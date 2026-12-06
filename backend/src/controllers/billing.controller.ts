import { Response, NextFunction } from "express";
import { prisma } from "../config/db.js";
import { AuthenticatedRequest } from "../middlewares/auth.middleware.js";
import { billingService } from "../services/billing/BillingService.js";
import { billingReconciliationService } from "../services/billing/BillingReconciliationService.js";
import { paymentRepository } from "../repositories/billing/index.js";

function pdfEscape(value: string) {
  return value
    .replace(/([\\()])/g, "\\$1")
    .replace(/[^\x20-\x7E]/g, "");
}

function makePdf(lines: string[]) {
  const content = [
    "BT",
    "/F1 16 Tf",
    "50 780 Td",
    ...lines.flatMap((line, i) => [i ? "0 -24 Td" : "", `(${pdfEscape(line)}) Tj`]),
    "ET",
  ].join("\n");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`,
  ];

  let out = "%PDF-1.4\n";
  const offsets: number[] = [];

  for (let i = 0; i < objects.length; i++) {
    offsets.push(Buffer.byteLength(out));
    out += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xref = Buffer.byteLength(out);
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;

  for (const off of offsets) {
    out += `${String(off).padStart(10, "0")} 00000 n \n`;
  }

  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(out);
}

export async function getUserInvoicesHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.userId;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
    const where = { subscription: { userId } };

    const [pgInvoices, mongoPayments] = await Promise.all([
      prisma.invoice.findMany({
        where,
        include: {
          subscription: {
            select: { name: true, currency: true },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      paymentRepository.listByUserId(userId, 100),
    ]);

    const mappedPg = pgInvoices.map((inv) => ({
      id: inv.id,
      number: inv.number,
      invoiceNumber: `INV-${inv.number}`,
      amountCents: inv.amountCents,
      amount: Math.round(inv.amountCents / 100),
      currency: inv.currency || inv.subscription?.currency || "INR",
      status: inv.status,
      createdAt: inv.createdAt,
      date: inv.createdAt,
      subscription: inv.subscription,
      pdfUrl: `/api/v1/billing/invoices/${inv.id}/pdf`,
    }));

    const mappedMongo = mongoPayments.map((pay) => {
      const pid = pay.providerPaymentId || String((pay as any)._id);
      const createdAt = pay.capturedAt || pay.createdAt || new Date();
      return {
        id: pid,
        number: pid.slice(-6).toUpperCase(),
        invoiceNumber: `PW-${pid.slice(-6).toUpperCase()}`,
        amountCents: pay.amountCents,
        amount: Math.round(pay.amountCents / 100),
        currency: pay.currency || "INR",
        status: pay.status === "CAPTURED" ? "paid" : pay.status.toLowerCase(),
        createdAt,
        date: createdAt,
        subscription: { name: "Paywatch Premium", currency: pay.currency || "INR" },
        pdfUrl: `/api/v1/billing/invoices/${pid}/pdf`,
      };
    });

    const combined = [...mappedMongo, ...mappedPg].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const total = combined.length;
    const start = (page - 1) * limit;
    const data = combined.slice(start, start + limit);

    return res.json({
      success: true,
      data,
      pagination: {
        page,
        limit,
        total,
        hasNext: page * limit < total,
      },
    });
  } catch (e) {
    next(e);
  }
}

export async function downloadInvoicePdfHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.userId;
    const invoice = await prisma.invoice.findFirst({
      where: {
        id: req.params.id,
        subscription: { userId },
      },
      include: {
        subscription: {
          include: { user: true, plan: true },
        },
      },
    });

    if (invoice) {
      const pdf = makePdf([
        `Paywatch Invoice #${invoice.number}`,
        `Customer: ${invoice.subscription.user.name}`,
        `Subscription: ${invoice.subscription.name}`,
        `Amount: ${invoice.subscription.currency} ${(invoice.amountCents / 100).toFixed(2)}`,
        `Status: ${invoice.status}`,
        `Date: ${invoice.createdAt.toLocaleDateString()}`,
      ]);

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="paywatch-invoice-${invoice.number}.pdf"`
      );
      return res.send(pdf);
    }

    // Check MongoDB Paywatch Premium payment receipts
    const userPayments = await paymentRepository.listByUserId(userId, 100);
    const payment = userPayments.find(
      (p) =>
        p.providerPaymentId === req.params.id ||
        String((p as any)._id) === req.params.id
    );

    if (!payment) {
      return res.status(404).json({ success: false, error: "Invoice not found" });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, email: true },
    });

    const receiptCode = (payment.providerPaymentId || String((payment as any)._id))
      .slice(-8)
      .toUpperCase();
    const receiptDate = new Date(payment.capturedAt || payment.createdAt || Date.now());
    const pdf = makePdf([
      `Paywatch Receipt #PW-${receiptCode}`,
      `Customer: ${user?.name || "Paywatch Member"} (${user?.email || ""})`,
      `Plan: Paywatch Premium (Monthly)`,
      `Payment ID: ${payment.providerPaymentId}`,
      `Amount: ${payment.currency || "INR"} ${(payment.amountCents / 100).toFixed(2)}`,
      `Status: ${payment.status}`,
      `Date: ${receiptDate.toLocaleDateString()}`,
    ]);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="paywatch-receipt-${receiptCode}.pdf"`
    );
    return res.send(pdf);
  } catch (e) {
    next(e);
  }
}

export async function getBillingSubscriptionHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.userId;
    const data = await billingService.getSubscriptionDetails(userId);
    return res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

export async function createCheckoutHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.userId;
    const { planSlug } = req.body || {};
    const data = await billingService.createCheckoutSession(userId, planSlug);
    return res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

export async function verifyPaymentHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.userId;
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_subscription_id,
      razorpay_signature,
    } = req.body;

    const data = await billingService.verifyPayment(userId, {
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      subscriptionId: razorpay_subscription_id,
      signature: razorpay_signature,
    });
    return res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

export async function cancelSubscriptionHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.userId;
    const data = await billingService.cancelSubscription(userId);
    return res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

export async function reconcileSubscriptionHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.userId;
    const data = await billingReconciliationService.reconcileUserBilling(userId);
    return res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

