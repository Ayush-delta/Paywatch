export type FeatureKey =
  | "SUBSCRIPTION_TRACKING"
  | "UPCOMING_CALENDAR"
  | "TRANSACTION_HISTORY"
  | "RECURRING_DETECTION"
  | "ADVANCED_INSIGHTS";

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

export interface FeatureMeta {
  key: FeatureKey;
  name: string;
  tagline: string;
  description: string;
  benefits: string[];
}

export const FEATURES_META: Record<FeatureKey, FeatureMeta> = {
  UPCOMING_CALENDAR: {
    key: "UPCOMING_CALENDAR",
    name: "Renewal Calendar",
    tagline: "Track 60-day renewal radar",
    description:
      "See all your upcoming subscription charges mapped out across a 60-day timeline so you're never surprised by unexpected recurring deductions.",
    benefits: [
      "Full 60-day interactive renewal timeline",
      "Exact charge day and billing cycle breakdowns",
      "Proactive advance alerts before charges hit your bank",
    ],
  },
  TRANSACTION_HISTORY: {
    key: "TRANSACTION_HISTORY",
    name: "Transaction History",
    tagline: "Searchable money movement",
    description:
      "Deep search and cross-category audit of all your bank and card transactions linked to recurring services.",
    benefits: [
      "Searchable cross-account payment timeline",
      "Automatic merchant normalization and categorization",
      "Instant matching with tracked subscriptions",
    ],
  },
  RECURRING_DETECTION: {
    key: "RECURRING_DETECTION",
    name: "Automated Detection",
    tagline: "AI-powered recurring detection",
    description:
      "Automatically scan transaction activity to discover hidden, forgotten, or zombie recurring charges without manual entry.",
    benefits: [
      "Zero-effort automated subscription discovery",
      "Confidence scores and billing pattern recognition",
      "One-click tracking of detected services",
    ],
  },
  ADVANCED_INSIGHTS: {
    key: "ADVANCED_INSIGHTS",
    name: "Advanced Insights",
    tagline: "Duplicate radar & price increase alerts",
    description:
      "Intelligent analytics that surface redundant streaming services, shadow subscriptions, and stealth price hikes.",
    benefits: [
      "Duplicate service and category overlap detection",
      "Historical price change tracking & increase warnings",
      "Actionable monthly cost-saving opportunities",
    ],
  },
  SUBSCRIPTION_TRACKING: {
    key: "SUBSCRIPTION_TRACKING",
    name: "Unlimited Subscriptions",
    tagline: "Track unlimited recurring services",
    description:
      "Remove the 4-subscription cap and track all your software, utilities, entertainment, and memberships in one central dashboard.",
    benefits: [
      "Unlimited active tracked subscriptions",
      "Unlimited renewal tracking and dunning monitors",
      "Custom categories and billing intervals",
    ],
  },
};

