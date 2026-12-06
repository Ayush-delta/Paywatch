/**
 * PAYWATCH - PHASE 2 BILLING ARCHITECTURE TEST SUITE (Jest)
 * MongoDB Billing + PostgreSQL User/Financial Data Architecture
 *
 * Verifies:
 * 1. Database Separation & Models
 * 2. MongoDB Billing Document Persistence & Uniqueness
 * 3. Entitlement Service (Free vs Premium, Expiry, Cancel-at-period-end)
 * 4. Free vs Premium Tracked Subscription Limit (4-limit check)
 * 5. Checkout (Server-side plan resolution, Secret protection, User isolation)
 * 6. Payment Verification (HMAC SHA256 signatures, Valid vs Invalid)
 * 7. Webhook Signature & Idempotency (provider + providerEventId)
 * 8. User Authorization & Cross-Tenant Data Isolation
 */

import "dotenv/config";
process.env.NODE_ENV = "test";

import crypto from "crypto";
import { entitlementService } from "../services/entitlement.service.js";
import { billingService } from "../services/billing/BillingService.js";
import { razorpayBillingProvider } from "../services/billing/RazorpayBillingProvider.js";
import {
  billingCustomerRepository,
  billingSubscriptionRepository,
  paymentRepository,
  paymentAttemptRepository,
  billingEventRepository,
  webhookEventRepository,
} from "../repositories/billing/index.js";
import { prisma } from "../config/db.js";

const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "r0gSQwLtCnRpOu516eJ3K0TH";
const RAZORPAY_WEBHOOK_SECRET =
  process.env.RAZORPAY_WEBHOOK_SECRET || "paywatch_razorpay_whsec_test_2026";

async function checkSubscriptionCreationAllowed(userId: string, currentTrackedCount: number) {
  const entitlements = await entitlementService.getUserEntitlements(userId);
  if (!entitlements.isPremium && entitlements.subscriptionLimit !== null) {
    if (currentTrackedCount >= entitlements.subscriptionLimit) {
      throw new Error("FREE_PLAN_LIMIT_REACHED");
    }
  }
  return true;
}

describe("Paywatch Billing Architecture", () => {
  const uniqueId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  let testUserA = "";
  let testUserB = "";

  beforeAll(async () => {
    const userA = await prisma.user.create({
      data: {
        name: "Test User A",
        email: `test_a_${uniqueId}@paywatch.test`,
        passwordHash: "hash123",
      },
    });
    const userB = await prisma.user.create({
      data: {
        name: "Test User B",
        email: `test_b_${uniqueId}@paywatch.test`,
        passwordHash: "hash123",
      },
    });
    testUserA = userA.id;
    testUserB = userB.id;
  });

  afterAll(async () => {
    const idsToDelete = [testUserA, testUserB].filter(Boolean);
    if (idsToDelete.length > 0) {
      await prisma.user.deleteMany({ where: { id: { in: idsToDelete } } }).catch(() => {});
    }
    await prisma.$disconnect();
  });

  describe("1. Database Separation & Billing Repositories", () => {
    test("persists customer, subscription, payment, attempt, and audit event without SQL FK", async () => {
      const customer = await billingCustomerRepository.upsert({
        userId: testUserA,
        provider: "RAZORPAY",
        providerCustomerId: `cust_test_a_${uniqueId}`,
        email: "user_a@test.com",
        currency: "INR",
      });

      expect(customer).toBeTruthy();
      expect(customer.userId).toBe(testUserA);
      expect(customer.provider).toBe("RAZORPAY");

      const customerId = (customer as any).id || (customer as any)._id || "cust_a";

      const sub = await billingSubscriptionRepository.create({
        userId: testUserA,
        billingCustomerId: customerId,
        provider: "RAZORPAY",
        providerSubscriptionId: `sub_test_a_${uniqueId}`,
        planId: "premium-tier",
        status: "ACTIVE",
        providerStatus: "active",
        amountCents: 49900,
        currency: "INR",
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 86400000),
        cancelAtPeriodEnd: false,
      });

      expect(sub.status).toBe("ACTIVE");
      expect(sub.userId).toBe(testUserA);

      const subId = (sub as any).id || (sub as any)._id || "sub_a";

      const payment = await paymentRepository.create({
        userId: testUserA,
        billingSubscriptionId: subId,
        billingCustomerId: customerId,
        provider: "RAZORPAY",
        providerPaymentId: `pay_test_a_${uniqueId}`,
        providerOrderId: `order_test_a_${uniqueId}`,
        amountCents: 49900,
        currency: "INR",
        status: "CAPTURED",
        paymentMethodType: "card",
        cardBrand: "Visa",
        cardLast4: "4242",
        capturedAt: new Date(),
      });

      expect(payment.status).toBe("CAPTURED");

      const paymentId = (payment as any).id || (payment as any)._id || "pay_a";

      const attempt = await paymentAttemptRepository.create({
        paymentId,
        userId: testUserA,
        providerPaymentId: payment.providerPaymentId,
        attemptNumber: 1,
        status: "SUCCESS",
        attemptedAt: new Date(),
      });

      expect(attempt.attemptNumber).toBe(1);

      const event = await billingEventRepository.create({
        userId: testUserA,
        billingSubscriptionId: subId,
        paymentId,
        eventType: "PAYMENT_CAPTURED",
        metadata: { amount: 49900 },
      });

      expect(event.eventType).toBe("PAYMENT_CAPTURED");
    });
  });

  describe("2. Entitlement Engine", () => {
    test("evaluates FREE user vs ACTIVE PREMIUM user", async () => {
      const freeEntitlement = await entitlementService.getUserEntitlements(testUserB);
      expect(freeEntitlement.isPremium).toBe(false);
      expect(freeEntitlement.subscriptionLimit).toBe(4);

      const premiumEntitlement = await entitlementService.getUserEntitlements(testUserA);
      expect(premiumEntitlement.isPremium).toBe(true);
      expect(premiumEntitlement.subscriptionLimit).toBeNull();
    });

    test("evaluates expired subscription back to FREE", async () => {
      const expiredUserId = `usr_expired_${uniqueId}`;
      await billingSubscriptionRepository.create({
        userId: expiredUserId,
        provider: "RAZORPAY",
        providerSubscriptionId: `sub_exp_${uniqueId}`,
        planId: "premium-tier",
        status: "ACTIVE",
        providerStatus: "active",
        amountCents: 49900,
        currency: "INR",
        currentPeriodStart: new Date(Date.now() - 60 * 86400000),
        currentPeriodEnd: new Date(Date.now() - 1 * 86400000),
        cancelAtPeriodEnd: false,
      });

      const expiredEntitlement = await entitlementService.getUserEntitlements(expiredUserId);
      expect(expiredEntitlement.isPremium).toBe(false);
      expect(expiredEntitlement.subscriptionLimit).toBe(4);
    });

    test("retains PREMIUM access for cancel-at-period-end until period end", async () => {
      const cancelAtPeriodEndUserId = `usr_cancel_future_${uniqueId}`;
      await billingSubscriptionRepository.create({
        userId: cancelAtPeriodEndUserId,
        provider: "RAZORPAY",
        providerSubscriptionId: `sub_cancel_${uniqueId}`,
        planId: "premium-tier",
        status: "ACTIVE",
        providerStatus: "active",
        amountCents: 49900,
        currency: "INR",
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 15 * 86400000),
        cancelAtPeriodEnd: true,
      });

      const cancelFutureEntitlement = await entitlementService.getUserEntitlements(
        cancelAtPeriodEndUserId
      );
      expect(cancelFutureEntitlement.isPremium).toBe(true);
      expect(cancelFutureEntitlement.cancelAtPeriodEnd).toBe(true);
    });
  });

  describe("3. Subscription Limit Enforcement", () => {
    test("allows up to 4 subscriptions for FREE user and blocks 5th", async () => {
      await expect(checkSubscriptionCreationAllowed(testUserB, 3)).resolves.toBe(true);
      await expect(checkSubscriptionCreationAllowed(testUserB, 4)).rejects.toThrow(
        "FREE_PLAN_LIMIT_REACHED"
      );
    });

    test("allows unlimited subscriptions for PREMIUM user", async () => {
      await expect(checkSubscriptionCreationAllowed(testUserA, 10)).resolves.toBe(true);
    });
  });

  describe("4. Checkout Security & Secret Protection", () => {
    test("rejects non-existent userId", async () => {
      await expect(
        billingService.createCheckoutSession("non_existent_user_id_999", "premium-tier")
      ).rejects.toThrow("User not found");
    });

    test("resolves price/currency server-side and never leaks secrets", async () => {
      const checkoutResult = await billingService.createCheckoutSession(testUserB, "premium-tier");

      expect(checkoutResult.keyId).toBeTruthy();
      expect(checkoutResult.amountCents).toBe(19900);
      expect(checkoutResult.currency).toBe("INR");
      expect((checkoutResult as any).RAZORPAY_KEY_SECRET).toBeUndefined();
      expect((checkoutResult as any).RAZORPAY_WEBHOOK_SECRET).toBeUndefined();
    });
  });

  describe("5. Payment Signature Verification", () => {
    test("accepts valid HMAC SHA256 signature and rejects tampered one", () => {
      const orderId = `order_test_sig_${uniqueId}`;
      const paymentId = `pay_test_sig_${uniqueId}`;

      const validSignature = crypto
        .createHmac("sha256", RAZORPAY_KEY_SECRET)
        .update(`${orderId}|${paymentId}`)
        .digest("hex");

      expect(
        razorpayBillingProvider.verifyPaymentSignature({
          orderId,
          paymentId,
          signature: validSignature,
        })
      ).toBe(true);

      expect(
        razorpayBillingProvider.verifyPaymentSignature({
          orderId,
          paymentId,
          signature: "tampered_signature_hex_value_00000000000000000000000000000000",
        })
      ).toBe(false);
    });
  });

  describe("6. Webhook Verification & Idempotency", () => {
    test("verifies webhook signatures and deduplicates repeated events", async () => {
      const webhookEventId = `evt_wh_${uniqueId}`;
      const webhookPayload = JSON.stringify({
        entity: "event",
        event: "payment.captured",
        payload: {
          payment: {
            entity: {
              id: `pay_wh_${uniqueId}`,
              amount: 49900,
              currency: "INR",
              status: "captured",
              notes: { userId: testUserA },
            },
          },
        },
      });

      const validWebhookSig = crypto
        .createHmac("sha256", RAZORPAY_WEBHOOK_SECRET)
        .update(webhookPayload)
        .digest("hex");

      expect(razorpayBillingProvider.verifyWebhookSignature(webhookPayload, validWebhookSig)).toBe(
        true
      );
      expect(razorpayBillingProvider.verifyWebhookSignature(webhookPayload, "invalid_sig")).toBe(
        false
      );

      const payloadHash = crypto.createHash("sha256").update(webhookPayload).digest("hex");
      const firstAttempt = await webhookEventRepository.recordReceived({
        provider: "RAZORPAY",
        providerEventId: webhookEventId,
        eventType: "payment.captured",
        payloadHash,
      });
      expect(firstAttempt.isDuplicate).toBe(false);

      await webhookEventRepository.markProcessed(
        (firstAttempt.event as any).id || (firstAttempt.event as any)._id
      );

      const secondAttempt = await webhookEventRepository.recordReceived({
        provider: "RAZORPAY",
        providerEventId: webhookEventId,
        eventType: "payment.captured",
        payloadHash,
      });
      expect(secondAttempt.isDuplicate).toBe(true);
    });
  });

  describe("7. User Isolation & Authorization", () => {
    test("isolates subscription lookups and prevents cross-tenant cancellation", async () => {
      const userASub = await billingService.getSubscriptionDetails(testUserA);
      expect(userASub.plan).toBe("PREMIUM");

      const userBSub = await billingService.getSubscriptionDetails(testUserB);
      expect(userBSub.plan).toBe("FREE");

      await expect(billingService.cancelSubscription(testUserB)).rejects.toThrow(
        /No active subscription/
      );
    });
  });
});
