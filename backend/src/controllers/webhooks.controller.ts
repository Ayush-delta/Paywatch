import { Request, Response } from "express";
import crypto from "node:crypto";
import pino from "pino";
import { prisma } from "../config/db.js";
import { razorpayBillingProvider } from "../services/billing/RazorpayBillingProvider.js";
import {
  webhookEventRepository,
  billingSubscriptionRepository,
  paymentRepository,
  paymentAttemptRepository,
  billingEventRepository,
  billingCustomerRepository,
} from "../repositories/billing/index.js";

const logger = pino({ level: process.env.LOG_LEVEL || "info" });

/**
 * PRODUCTION RAZORPAY WEBHOOK HANDLER
 * 1. Reads raw buffer
 * 2. Timing-safe HMAC SHA256 signature verification
 * 3. MongoDB WebhookEvent idempotency check
 * 4. State machine event handling for subscription lifecycle
 */
export async function handleRazorpayWebhook(req: Request, res: Response) {
  try {
    const raw = Buffer.isBuffer(req.body)
      ? req.body.toString("utf8")
      : typeof req.body === "string"
      ? req.body
      : JSON.stringify(req.body || {});

    const signature = String(req.headers["x-razorpay-signature"] || "");

    // 1. Signature Verification
    const isValid = razorpayBillingProvider.verifyWebhookSignature(raw, signature);
    if (!isValid && process.env.NODE_ENV === "production") {
      logger.warn("Razorpay webhook rejected: invalid X-Razorpay-Signature");
      return res.status(401).json({ success: false, error: "Invalid webhook signature" });
    }

    const event = JSON.parse(raw || "{}");
    const providerEventId = String(
      event.id || req.headers["x-razorpay-event-id"] || `rzp_ev_${Date.now()}`
    );
    const eventType = String(event.event || event.type || "unknown");

    // 2. Idempotency Check in MongoDB
    const payloadHash = crypto.createHash("sha256").update(raw).digest("hex");
    const { isDuplicate } = await webhookEventRepository.recordReceived(
      "RAZORPAY",
      providerEventId,
      eventType,
      payloadHash
    );

    if (isDuplicate) {
      logger.info({ providerEventId, eventType }, "Deduplicated webhook event; already processed");
      return res.json({ received: true, deduplicated: true });
    }

    // 3. Process Event Lifecycle
    const payload = event.payload || {};
    const subEntity = payload.subscription?.entity;
    const paymentEntity = payload.payment?.entity;
    const orderEntity = payload.order?.entity;

    const providerSubId =
      subEntity?.id ||
      paymentEntity?.subscription_id ||
      paymentEntity?.order_id ||
      orderEntity?.id;

    // Resolve userId from notes or existing subscription
    let userId: string | null = null;
    if (subEntity?.notes?.userId) userId = subEntity.notes.userId;
    if (!userId && paymentEntity?.notes?.userId) userId = paymentEntity.notes.userId;
    if (!userId && providerSubId) {
      const existingSub = await billingSubscriptionRepository.findByProviderSubscriptionId(providerSubId);
      if (existingSub) userId = existingSub.userId;
    }

    if (userId && providerSubId) {
      const now = new Date();
      switch (eventType) {
        case "subscription.authenticated":
        case "subscription.activated": {
          const currentPeriodEnd = subEntity?.current_end
            ? new Date(subEntity.current_end * 1000)
            : new Date(now.getTime() + 30 * 86400000);

          await billingSubscriptionRepository.updateStatus(
            providerSubId,
            "ACTIVE",
            subEntity?.status || "active",
            {
              currentPeriodStart: subEntity?.current_start
                ? new Date(subEntity.current_start * 1000)
                : now,
              currentPeriodEnd,
              cancelAtPeriodEnd: false,
            }
          );

          await billingEventRepository.record({
            userId,
            billingSubscriptionId: providerSubId,
            eventType: "SUBSCRIPTION_ACTIVATED",
            metadata: { currentPeriodEnd },
          });
          break;
        }

        case "subscription.charged":
        case "payment.captured": {
          const paymentId = paymentEntity?.id || `pay_${Date.now()}`;
          const amountCents = paymentEntity?.amount || 19900;
          const currency = paymentEntity?.currency || "INR";

          await billingSubscriptionRepository.updateStatus(
            providerSubId,
            "ACTIVE",
            "active",
            {
              currentPeriodStart: now,
              currentPeriodEnd: new Date(now.getTime() + 30 * 86400000),
            }
          );

          await paymentRepository.upsert({
            userId,
            billingSubscriptionId: providerSubId,
            provider: "RAZORPAY",
            providerPaymentId: paymentId,
            providerOrderId: paymentEntity?.order_id,
            amountCents,
            currency,
            status: "CAPTURED",
            capturedAt: now,
            paymentMethodType: paymentEntity?.method,
            cardBrand: paymentEntity?.card?.network,
            cardLast4: paymentEntity?.card?.last4,
          });

          await paymentAttemptRepository.record({
            paymentId,
            userId,
            providerPaymentId: paymentId,
            status: "SUCCESS",
          });

          await billingEventRepository.record({
            userId,
            billingSubscriptionId: providerSubId,
            paymentId,
            eventType: "PAYMENT_CAPTURED",
            metadata: { amountCents, currency },
          });
          break;
        }

        case "subscription.halted":
        case "payment.failed": {
          const paymentId = paymentEntity?.id || `pay_fail_${Date.now()}`;
          await billingSubscriptionRepository.updateStatus(
            providerSubId,
            "PAST_DUE",
            "halted"
          );

          await paymentAttemptRepository.record({
            paymentId,
            userId,
            providerPaymentId: paymentId,
            status: "FAILED",
            failureCode: paymentEntity?.error_code,
            failureMessage: paymentEntity?.error_description,
          });

          await billingEventRepository.record({
            userId,
            billingSubscriptionId: providerSubId,
            paymentId,
            eventType: "PAYMENT_FAILED",
            metadata: {
              code: paymentEntity?.error_code,
              description: paymentEntity?.error_description,
            },
          });
          break;
        }

        case "subscription.paused": {
          await billingSubscriptionRepository.updateStatus(
            providerSubId,
            "PAUSED",
            "paused"
          );

          await billingEventRepository.record({
            userId,
            billingSubscriptionId: providerSubId,
            eventType: "SUBSCRIPTION_PAUSED",
          });
          break;
        }

        case "subscription.resumed": {
          await billingSubscriptionRepository.updateStatus(
            providerSubId,
            "ACTIVE",
            "active"
          );

          await billingEventRepository.record({
            userId,
            billingSubscriptionId: providerSubId,
            eventType: "SUBSCRIPTION_RESUMED",
          });
          break;
        }

        case "subscription.cancelled": {
          await billingSubscriptionRepository.updateStatus(
            providerSubId,
            "CANCELLED",
            "cancelled",
            { cancelledAt: now }
          );

          await billingEventRepository.record({
            userId,
            billingSubscriptionId: providerSubId,
            eventType: "SUBSCRIPTION_CANCELLED",
          });
          break;
        }

        default:
          logger.info({ eventType }, "Unhandled Razorpay webhook event recorded");
          break;
      }
    }

    // 4. Mark WebhookEvent as processed in MongoDB
    await webhookEventRepository.markProcessed("RAZORPAY", providerEventId);

    return res.json({ received: true });
  } catch (error: any) {
    logger.error({ error: error.message }, "Error processing Razorpay webhook");
    return res.status(500).json({ success: false, error: "Webhook processing failed" });
  }
}

/**
 * Legacy Webhook Handler (PostgreSQL backward compatibility)
 */
export async function handlePaymentWebhook(req: Request, res: Response) {
  try {
    const raw = Buffer.isBuffer(req.body)
      ? req.body.toString("utf8")
      : JSON.stringify(req.body || {});

    const secret = process.env.WEBHOOK_SIGNING_SECRET;
    const signature = String(req.headers["x-paywatch-signature"] || "");

    if (secret) {
      const expected = crypto.createHmac("sha256", secret).update(raw).digest("hex");
      if (
        !signature ||
        signature.length !== expected.length ||
        !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
      ) {
        return res.status(401).json({ success: false, error: "Invalid webhook signature" });
      }
    }

    const event = JSON.parse(raw || "{}");
    const id = String(event.id || req.headers["x-event-id"] || "");

    if (id) {
      await prisma.webhookEvent.upsert({
        where: { id },
        create: { id, type: String(event.type || "unknown"), status: "processed" },
        update: { attempts: { increment: 1 }, status: "processed" },
      });
    }

    return res.json({ received: true });
  } catch (error) {
    return res.status(500).json({ success: false, error: "Legacy webhook processing failed" });
  }
}
