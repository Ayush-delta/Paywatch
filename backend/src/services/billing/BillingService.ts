import pino from "pino";
import { prisma } from "../../config/db.js";
import { razorpayBillingProvider } from "./RazorpayBillingProvider.js";
import {
  billingCustomerRepository,
  billingSubscriptionRepository,
  paymentRepository,
  paymentAttemptRepository,
  billingEventRepository,
  billingPaymentMethodRepository,
} from "../../repositories/billing/index.js";

const logger = pino({ level: process.env.LOG_LEVEL || "info" });

export interface CheckoutResult {
  subscriptionId: string;
  keyId: string;
  amountCents: number;
  currency: string;
  customerName: string;
  customerEmail: string;
}

export class BillingService {
  /**
   * 1. CREATE CHECKOUT SESSION
   * Resolves plan server-side, validates Postgres user, prepares Mongo customer & subscription
   */
  async createCheckoutSession(
    userId: string,
    planSlug = "PREMIUM_MONTHLY"
  ): Promise<CheckoutResult> {
    // 1. Validate user exists in PostgreSQL (Source of truth for users)
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true },
    });

    if (!user) {
      throw new Error("User not found");
    }

    // 2. Server-side Plan resolution (Never trust frontend price/currency)
    const planDetails = {
      name: "Paywatch Premium",
      slug: planSlug,
      amountCents: 19900, // ₹199 / month in minor units
      currency: "INR",
    };

    // 3. Find or Create MongoDB BillingCustomer
    let customer = await billingCustomerRepository.findByUserId(userId);
    if (!customer) {
      const razorpayCustomer = await razorpayBillingProvider.createCustomer({
        id: user.id,
        name: user.name,
        email: user.email,
      });

      customer = await billingCustomerRepository.upsert({
        userId: user.id,
        provider: "RAZORPAY",
        providerCustomerId: razorpayCustomer.customerId,
        email: user.email,
        currency: planDetails.currency,
      });
    }

    // 4. Create Razorpay Subscription
    // Uses RAZORPAY_PLAN_ID if valid, or dynamically resolves/creates a monthly ₹199 plan in Razorpay
    const configPlanId = process.env.RAZORPAY_PLAN_ID?.startsWith("plan_")
      ? process.env.RAZORPAY_PLAN_ID
      : undefined;

    logger.info(
      { configPlanId, targetPlan: "PREMIUM_MONTHLY" },
      "Creating Razorpay recurring subscription session"
    );

    const razorpaySession = await razorpayBillingProvider.createSubscription({
      customerId: customer.providerCustomerId,
      planId: configPlanId,
      totalCount: 12,
      notes: {
        userId: user.id,
        planSlug: planDetails.slug,
      },
    });

    // 5. Persist initial incomplete subscription in MongoDB
    await billingSubscriptionRepository.upsert({
      userId: user.id,
      billingCustomerId: customer.providerCustomerId,
      provider: "RAZORPAY",
      providerSubscriptionId: razorpaySession.subscriptionId,
      planId: razorpaySession.planId || planDetails.slug,
      status: "INCOMPLETE",
      providerStatus: "created",
      amountCents: planDetails.amountCents,
      currency: planDetails.currency,
    });

    // 6. Log BillingEvent in MongoDB
    await billingEventRepository.record({
      userId: user.id,
      billingSubscriptionId: razorpaySession.subscriptionId,
      eventType: "SUBSCRIPTION_CREATED",
      metadata: {
        amountCents: planDetails.amountCents,
        currency: planDetails.currency,
        planSlug: planDetails.slug,
      },
    });

    return {
      subscriptionId: razorpaySession.subscriptionId,
      keyId: razorpaySession.keyId,
      amountCents: razorpaySession.amountCents,
      currency: razorpaySession.currency,
      customerName: user.name,
      customerEmail: user.email,
    };
  }

  /**
   * 2. SERVER-SIDE PAYMENT VERIFICATION
   * Validates Razorpay signature server-side and promotes subscription to ACTIVE in MongoDB
   */
  async verifyPayment(
    userId: string,
    params: {
      paymentId: string;
      orderId?: string;
      subscriptionId?: string;
      signature: string;
    }
  ): Promise<{ success: boolean; isPremium: boolean; message: string }> {
    const { paymentId, orderId, subscriptionId, signature } = params;

    // 1. Verify cryptographic signature server-side
    const isValid = razorpayBillingProvider.verifyPaymentSignature({
      orderId,
      subscriptionId,
      paymentId,
      signature,
    });

    if (!isValid) {
      await paymentAttemptRepository.record({
        paymentId,
        userId,
        providerPaymentId: paymentId,
        status: "FAILED",
        failureCode: "INVALID_SIGNATURE",
        failureMessage: "Server signature verification failed",
      });
      throw new Error("Invalid payment signature from provider");
    }

    const providerSubId = subscriptionId || orderId || `sub_${paymentId}`;
    const now = new Date();
    const currentPeriodEnd = new Date(now.getTime() + 30 * 86400000); // 30-day billing cycle

    // 2. Update MongoDB BillingSubscription to ACTIVE
    await billingSubscriptionRepository.upsert({
      userId,
      billingCustomerId: `cust_${userId.slice(0, 8)}`,
      provider: "RAZORPAY",
      providerSubscriptionId: providerSubId,
      status: "ACTIVE",
      providerStatus: "active",
      amountCents: 19900,
      currency: "INR",
      currentPeriodStart: now,
      currentPeriodEnd,
      cancelAtPeriodEnd: false,
    });

    // 3. Record captured payment in MongoDB
    await paymentRepository.upsert({
      userId,
      billingSubscriptionId: providerSubId,
      provider: "RAZORPAY",
      providerPaymentId: paymentId,
      providerOrderId: orderId,
      amountCents: 19900,
      currency: "INR",
      status: "CAPTURED",
      capturedAt: now,
    });

    // 4. Record successful PaymentAttempt
    await paymentAttemptRepository.record({
      paymentId,
      userId,
      providerPaymentId: paymentId,
      status: "SUCCESS",
    });

    // 5. Record BillingEvents in MongoDB
    await billingEventRepository.record({
      userId,
      billingSubscriptionId: providerSubId,
      paymentId,
      eventType: "PAYMENT_CAPTURED",
      metadata: { amountCents: 19900, currency: "INR" },
    });

    await billingEventRepository.record({
      userId,
      billingSubscriptionId: providerSubId,
      paymentId,
      eventType: "ENTITLEMENT_ACTIVATED",
      metadata: { currentPeriodEnd },
    });

    // 6. Log audit entry in PostgreSQL Activity
    try {
      await prisma.activity.create({
        data: {
          userId,
          type: "user",
          message: "Upgraded to Paywatch Premium (Active subscription)",
          meta: { providerPaymentId: paymentId, providerSubscriptionId: providerSubId },
        },
      });
    } catch (e) {
      logger.warn({ err: e }, "Could not record activity in Postgres");
    }

    // 7. Auto-save payment method (card) from Razorpay — non-fatal
    try {
      const paymentDetails = await razorpayBillingProvider.fetchPayment(paymentId);
      if (paymentDetails?.card) {
        const card = paymentDetails.card;
        const brand = card.network || card.issuer || "Card";
        const last4 = card.last4 || "****";
        const expiryMonth = Number(card.expiry_month) || 12;
        const expiryYear = Number(card.expiry_year) || 2030;
        const tokenId = card.token_id || card.id || paymentId;

        // Save to MongoDB BillingPaymentMethod (billing source of truth)
        await billingPaymentMethodRepository.upsert({
          userId,
          provider: "RAZORPAY",
          providerPaymentMethodId: tokenId,
          type: "CARD",
          brand,
          last4,
          expiryMonth,
          expiryYear,
          isDefault: true,
        });

        // Sync to Postgres PaymentMethod (used by subscription relations)
        const existingPg = await prisma.paymentMethod.findFirst({
          where: { userId, razorpayTokenId: tokenId },
        });

        if (!existingPg) {
          const pgPm = await prisma.paymentMethod.create({
            data: {
              userId,
              brand,
              last4,
              expiryMonth,
              expiryYear,
              razorpayTokenId: tokenId,
              isDefault: true,
            },
          });
          // Clear old defaults
          await prisma.paymentMethod.updateMany({
            where: { userId, id: { not: pgPm.id } },
            data: { isDefault: false },
          });
        }

        logger.info({ userId, brand, last4 }, "Payment method auto-saved after successful checkout");
      } else if (paymentDetails?.method === "upi") {
        // UPI payment — save as UPI method type (no card details)
        await billingPaymentMethodRepository.upsert({
          userId,
          provider: "RAZORPAY",
          providerPaymentMethodId: paymentId,
          type: "UPI",
          brand: "UPI",
          isDefault: true,
        });
        logger.info({ userId }, "UPI payment method recorded after successful checkout");
      }
    } catch (pmErr) {
      logger.warn({ err: pmErr }, "Auto-save payment method failed — payment still verified");
    }

    return {
      success: true,
      isPremium: true,
      message: "Payment successfully verified. You now have Paywatch Premium!",
    };
  }

  /**
   * 3. CANCEL SUBSCRIPTION
   * Sets cancelAtPeriodEnd = true. Keeps access until currentPeriodEnd.
   */
  async cancelSubscription(userId: string): Promise<{ success: boolean; message: string }> {
    const sub = await billingSubscriptionRepository.findActiveByUserId(userId);
    if (!sub) {
      throw new Error("No active subscription found to cancel");
    }

    await razorpayBillingProvider.cancelSubscription(sub.providerSubscriptionId, true);

    await billingSubscriptionRepository.updateStatus(
      sub.providerSubscriptionId,
      "ACTIVE", // Keep ACTIVE until currentPeriodEnd
      "cancelled_at_period_end",
      { cancelAtPeriodEnd: true, cancelledAt: new Date() }
    );

    await billingEventRepository.record({
      userId,
      billingSubscriptionId: sub.providerSubscriptionId,
      eventType: "SUBSCRIPTION_CANCELLED",
      metadata: {
        cancelAtPeriodEnd: true,
        accessUntil: sub.currentPeriodEnd,
      },
    });

    return {
      success: true,
      message: "Subscription will cancel at the end of the current billing period.",
    };
  }

  /**
   * 3b. CLEANUP BILLING ON ACCOUNT DELETION
   * Cancels any active Razorpay subscription immediately and removes customer/payment method PII.
   */
  async cleanupUserBilling(userId: string): Promise<void> {
    const activeSub = await billingSubscriptionRepository.findActiveByUserId(userId);
    if (activeSub) {
      try {
        await razorpayBillingProvider.cancelSubscription(
          activeSub.providerSubscriptionId,
          false
        );
      } catch (err: any) {
        logger.warn(
          { userId, subscriptionId: activeSub.providerSubscriptionId, error: err.message },
          "Unable to cancel Razorpay subscription during account deletion"
        );
      }

      const now = new Date();
      await billingSubscriptionRepository.updateStatus(
        activeSub.providerSubscriptionId,
        "CANCELLED",
        "cancelled",
        { cancelAtPeriodEnd: false, cancelledAt: now, endedAt: now }
      );

      await billingEventRepository.record({
        userId,
        billingSubscriptionId: activeSub.providerSubscriptionId,
        eventType: "SUBSCRIPTION_CANCELLED",
        metadata: { reason: "account_deleted" },
      });
    }

    await Promise.all([
      billingPaymentMethodRepository.deleteByUserId(userId),
      billingCustomerRepository.deleteByUserId(userId),
    ]);
  }

  /**
   * 4. GET BILLING SUBSCRIPTION VIEW
   */
  async getSubscriptionDetails(userId: string) {
    const sub = await billingSubscriptionRepository.findByUserId(userId);
    const defaultPm = await billingPaymentMethodRepository.findDefaultByUserId(userId);

    const now = new Date();
    const isActive =
      sub &&
      (sub.status === "ACTIVE" || sub.status === "TRIALING") &&
      (!sub.currentPeriodEnd || new Date(sub.currentPeriodEnd) >= now);

    if (isActive) {
      return {
        planId: sub.planId || "premium-tier",
        planName: "Paywatch Premium",
        plan: "PREMIUM",
        amount: sub.amountCents / 100,
        amountCents: sub.amountCents,
        priceFormatted: `₹${(sub.amountCents / 100).toFixed(0)} / month`,
        currency: sub.currency || "INR",
        interval: "month",
        billingCycle: "monthly",
        status: sub.status.toLowerCase(),
        nextBillingDate: sub.currentPeriodEnd,
        cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
        subscriptionLimit: null,
        features: [
          "Unlimited recurring subscriptions",
          "Automated renewal radar & alerts",
          "Advanced multi-category spend breakdown",
          "Direct open banking and card sync",
          "Downloadable PDF expense receipts",
        ],
        paymentMethod: defaultPm
          ? {
              brand: defaultPm.brand || "Visa",
              last4: defaultPm.last4 || "4242",
              expiry: `${defaultPm.expiryMonth || 12}/${defaultPm.expiryYear || 28}`,
            }
          : undefined,
      };
    }

    return {
      planId: "free-tier",
      planName: "Paywatch Free",
      plan: "FREE",
      amount: 0,
      amountCents: 0,
      priceFormatted: "₹0 / month",
      currency: "INR",
      interval: "month",
      billingCycle: "monthly",
      status: "active",
      subscriptionLimit: 4,
      cancelAtPeriodEnd: false,
      features: [
        "Up to 4 recurring subscriptions",
        "Automated renewal radar & notifications",
        "Basic cashflow & spending breakdowns",
        "Direct financial account sync",
      ],
      paymentMethod: defaultPm
        ? {
            brand: defaultPm.brand || "Visa",
            last4: defaultPm.last4 || "4242",
            expiry: `${defaultPm.expiryMonth || 12}/${defaultPm.expiryYear || 28}`,
          }
        : undefined,
    };
  }
}

export const billingService = new BillingService();
