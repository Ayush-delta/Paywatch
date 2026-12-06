/**
 * PAYWATCH - BILLING RECEIPTS, ACCOUNT DELETION CLEANUP & SUPPORT TESTS (Jest)
 *
 * Verifies:
 * 1. Unified billing invoices include Paywatch Premium MongoDB payments + PDF receipt generation
 * 2. Account deletion billing cleanup cancels active subscription and cleans customer/payment-method records
 * 3. Support ticket endpoint persists ticket Activity in PostgreSQL and returns ticket reference
 */

import "dotenv/config";
process.env.NODE_ENV = "test";

import crypto from "crypto";
import { prisma } from "../config/db.js";
import { billingService } from "../services/billing/BillingService.js";
import { entitlementService } from "../services/entitlement.service.js";
import {
  billingCustomerRepository,
  billingPaymentMethodRepository,
  billingSubscriptionRepository,
  paymentRepository,
} from "../repositories/billing/index.js";
import {
  downloadInvoicePdfHandler,
  getUserInvoicesHandler,
} from "../controllers/billing.controller.js";
import { submitSupportTicket } from "../controllers/users.controller.js";

function createMockRes() {
  const res: any = {
    statusCode: 200,
    headers: {} as Record<string, string>,
    body: undefined as any,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    setHeader(k: string, v: string) {
      this.headers[k] = v;
    },
    json(payload: any) {
      this.body = payload;
      return this;
    },
    send(payload: any) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

describe("Paywatch Billing Receipts, Deletion Cleanup & Support", () => {
  const runId = `${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;
  let userId = "";

  beforeAll(async () => {
    const user = await prisma.user.create({
      data: {
        name: "Gaps Test User",
        email: `gaps_${runId}@paywatch.test`,
        passwordHash: "hash123",
      },
    });
    userId = user.id;
  });

  afterAll(async () => {
    if (userId) {
      await prisma.user.delete({ where: { id: userId } }).catch(() => {});
    }
    await prisma.$disconnect();
  });

  test("1. Unified billing invoices include Paywatch Premium payments and generate PDF receipts", async () => {
    const providerPaymentId = `pay_gap_${runId}`;
    await paymentRepository.upsert({
      userId,
      billingSubscriptionId: `sub_gap_${runId}`,
      provider: "RAZORPAY",
      providerPaymentId,
      amountCents: 19900,
      currency: "INR",
      status: "CAPTURED",
      capturedAt: new Date(),
    });

    const listReq: any = { user: { userId }, query: {} };
    const listRes = createMockRes();
    await getUserInvoicesHandler(listReq, listRes, (err) => {
      if (err) throw err;
    });

    expect(listRes.statusCode).toBe(200);
    expect(listRes.body?.success).toBe(true);
    const found = listRes.body?.data?.find((i: any) => i.id === providerPaymentId);
    expect(found).toBeDefined();
    expect(found.amount).toBe(199);
    expect(found.status).toBe("paid");
    expect(found.pdfUrl).toBe(`/api/v1/billing/invoices/${providerPaymentId}/pdf`);

    const pdfReq: any = { user: { userId }, params: { id: providerPaymentId } };
    const pdfRes = createMockRes();
    await downloadInvoicePdfHandler(pdfReq, pdfRes, (err) => {
      if (err) throw err;
    });

    expect(pdfRes.headers["Content-Type"]).toBe("application/pdf");
    expect(Buffer.isBuffer(pdfRes.body)).toBe(true);
    expect(pdfRes.body.toString("utf8")).toContain("%PDF-1.4");
    expect(pdfRes.body.toString("utf8")).toContain("Paywatch Premium");
  });

  test("2. cleanupUserBilling cancels active subscription and removes customer/payment method PII", async () => {
    const subId = `sub_del_${runId}`;
    await billingCustomerRepository.upsert({
      userId,
      provider: "RAZORPAY",
      providerCustomerId: `cust_del_${runId}`,
      email: `gaps_${runId}@paywatch.test`,
      currency: "INR",
    });

    await billingPaymentMethodRepository.upsert({
      userId,
      provider: "RAZORPAY",
      providerPaymentMethodId: `pm_del_${runId}`,
      type: "CARD",
      brand: "Visa",
      last4: "4366",
      isDefault: true,
    });

    await billingSubscriptionRepository.upsert({
      userId,
      billingCustomerId: `cust_del_${runId}`,
      provider: "RAZORPAY",
      providerSubscriptionId: subId,
      status: "ACTIVE",
      amountCents: 19900,
      currentPeriodEnd: new Date(Date.now() + 30 * 86400000),
    });

    expect((await entitlementService.getUserEntitlements(userId)).isPremium).toBe(true);

    await billingService.cleanupUserBilling(userId);

    const updatedSub = await billingSubscriptionRepository.findByProviderSubscriptionId(subId);
    expect(updatedSub?.status).toBe("CANCELLED");
    expect(await billingCustomerRepository.findByUserId(userId)).toBeNull();
    expect(await billingPaymentMethodRepository.findDefaultByUserId(userId)).toBeNull();
    expect((await entitlementService.getUserEntitlements(userId)).isPremium).toBe(false);
  });

  test("3. submitSupportTicket persists ticket in Activity and returns ticket ID", async () => {
    const req: any = {
      user: { userId },
      body: {
        subject: "Billing question",
        message: "Testing end-to-end support ticket creation in PostgreSQL.",
      },
    };
    const res = createMockRes();
    await submitSupportTicket(req, res, (err) => {
      if (err) throw err;
    });

    expect(res.statusCode).toBe(201);
    expect(res.body?.success).toBe(true);
    expect(res.body?.data?.ticketId).toMatch(/^PW-/);

    const saved = await prisma.activity.findFirst({
      where: { userId, type: "support_ticket" },
      orderBy: { createdAt: "desc" },
    });
    expect(saved).not.toBeNull();
    expect(saved?.message).toContain("Billing question");
  });
});
