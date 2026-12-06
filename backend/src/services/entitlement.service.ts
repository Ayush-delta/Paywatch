import { billingSubscriptionRepository } from "../repositories/billing/BillingSubscriptionRepository.js";

export type FeatureKey =
  | "SUBSCRIPTION_TRACKING"
  | "UPCOMING_CALENDAR"
  | "TRANSACTION_HISTORY"
  | "RECURRING_DETECTION"
  | "ADVANCED_INSIGHTS";

export interface UserEntitlements {
  isPremium: boolean;
  plan: "PREMIUM" | "FREE";
  subscriptionLimit: number | null;
  currentPeriodEnd?: Date | null;
  cancelAtPeriodEnd: boolean;
  features: FeatureKey[];
}

export interface EntitlementsApiResponse {
  tier: "FREE" | "PREMIUM";
  isPremium: boolean;
  limits: {
    trackedSubscriptions: number | null;
  };
  features: {
    subscriptionTracking: boolean;
    upcomingCalendar: boolean;
    transactionHistory: boolean;
    recurringDetection: boolean;
    advancedInsights: boolean;
  };
}

export const PREMIUM_FEATURES: FeatureKey[] = [
  "SUBSCRIPTION_TRACKING",
  "UPCOMING_CALENDAR",
  "TRANSACTION_HISTORY",
  "RECURRING_DETECTION",
  "ADVANCED_INSIGHTS",
];

export const FREE_FEATURES: FeatureKey[] = [
  "SUBSCRIPTION_TRACKING",
];

export class EntitlementService {
  /**
   * Authoritative source of truth for user plan and entitlements.
   * Queries MongoDB BillingSubscription. Never trusts client or User.isPremium.
   */
  async getUserEntitlements(userId: string): Promise<UserEntitlements> {
    const activeSub = await billingSubscriptionRepository.findActiveByUserId(userId);

    if (activeSub) {
      return {
        isPremium: true,
        plan: "PREMIUM",
        subscriptionLimit: null, // Unlimited
        currentPeriodEnd: activeSub.currentPeriodEnd || null,
        cancelAtPeriodEnd: Boolean(activeSub.cancelAtPeriodEnd),
        features: PREMIUM_FEATURES,
      };
    }

    return {
      isPremium: false,
      plan: "FREE",
      subscriptionLimit: 4, // Max 4 tracked subscriptions for free tier
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
      features: FREE_FEATURES,
    };
  }

  async hasFeature(userId: string, feature: FeatureKey): Promise<boolean> {
    const entitlements = await this.getUserEntitlements(userId);
    return entitlements.features.includes(feature);
  }

  async getEntitlementsPayload(userId: string): Promise<EntitlementsApiResponse> {
    const ent = await this.getUserEntitlements(userId);
    return {
      tier: ent.plan,
      isPremium: ent.isPremium,
      limits: {
        trackedSubscriptions: ent.subscriptionLimit,
      },
      features: {
        subscriptionTracking: ent.features.includes("SUBSCRIPTION_TRACKING"),
        upcomingCalendar: ent.features.includes("UPCOMING_CALENDAR"),
        transactionHistory: ent.features.includes("TRANSACTION_HISTORY"),
        recurringDetection: ent.features.includes("RECURRING_DETECTION"),
        advancedInsights: ent.features.includes("ADVANCED_INSIGHTS"),
      },
    };
  }
}

export const entitlementService = new EntitlementService();
