import pino from "pino";
import { razorpayBillingProvider } from "./RazorpayBillingProvider.js";
import {
  billingSubscriptionRepository,
  billingEventRepository,
} from "../../repositories/billing/index.js";

const logger = pino({ level: process.env.LOG_LEVEL || "info" });

export class BillingReconciliationService {
  async reconcileUserBilling(userId: string) {
    const sub = await billingSubscriptionRepository.findByUserId(userId);
    if (!sub || !sub.providerSubscriptionId) {
      return { status: "no_subscription" };
    }

    try {
      const providerState = await razorpayBillingProvider.fetchSubscription(
        sub.providerSubscriptionId
      );
      if (!providerState) {
        return { status: "provider_not_found" };
      }

      const pStatus = (providerState.status || "").toLowerCase();
      let shouldUpdate = false;
      let newInternalStatus = sub.status;

      if (pStatus === "halted" && sub.status !== "PAST_DUE") {
        newInternalStatus = "PAST_DUE";
        shouldUpdate = true;
      } else if (pStatus === "cancelled" && sub.status !== "CANCELLED") {
        newInternalStatus = "CANCELLED";
        shouldUpdate = true;
      } else if (pStatus === "active" && sub.status !== "ACTIVE") {
        newInternalStatus = "ACTIVE";
        shouldUpdate = true;
      }

      if (shouldUpdate) {
        await billingSubscriptionRepository.updateStatus(
          sub.providerSubscriptionId,
          newInternalStatus,
          pStatus
        );

        await billingEventRepository.record({
          userId,
          billingSubscriptionId: sub.providerSubscriptionId,
          eventType: "BILLING_RECONCILED",
          metadata: {
            previousStatus: sub.status,
            reconciledStatus: newInternalStatus,
            providerStatus: pStatus,
          },
        });

        logger.info(
          { userId, previous: sub.status, newStatus: newInternalStatus },
          "Billing status reconciled against provider"
        );
      }

      return {
        status: "reconciled",
        previousStatus: sub.status,
        currentStatus: newInternalStatus,
      };
    } catch (err: any) {
      logger.error({ error: err.message, userId }, "Reconciliation error");
      return { status: "error", message: err.message };
    }
  }
}

export const billingReconciliationService = new BillingReconciliationService();
