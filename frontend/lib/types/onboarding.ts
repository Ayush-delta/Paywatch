export type Profession =
  | "student"
  | "employee"
  | "freelancer"
  | "business_owner"
  | "professional"
  | "other";

export type UseCase =
  | "subscription_tracking"
  | "recurring_payment_tracking"
  | "renewal_tracking"
  | "forgotten_subscription_detection"
  | "spending_understanding"
  | "savings"
  | "financial_organization";

export type PrimaryGoal =
  | "understand_spending"
  | "reduce_recurring_spending"
  | "never_miss_renewals"
  | "find_forgotten_subscriptions"
  | "financial_visibility";

export type PaymentPreference =
  | "credit_card"
  | "debit_card"
  | "bank_account"
  | "upi"
  | "multiple";

export type FinancialConnectionStatus =
  | "not_started"
  | "connecting"
  | "connected"
  | "importing"
  | "processing"
  | "completed"
  | "failed";

export type OnboardingStep =
  | "welcome"
  | "profession"
  | "use_case"
  | "goal"
  | "payment_preferences"
  | "connect"
  | "discovery"
  | "complete";

export interface SubscriptionCandidate {
  id: string;
  name: string;
  category: string;
  cost: number;
  currency: string;
  billingCycle: "monthly" | "yearly" | "quarterly" | "weekly";
  confidencePercent: number;
  status: "pending" | "added" | "ignored";
  icon?: string;
}

export interface OnboardingProfile {
  profession?: Profession;
  useCases: UseCase[];
  primaryGoal?: PrimaryGoal;
  paymentPreferences: PaymentPreference[];
  connectionStatus: FinancialConnectionStatus;
  connectedProviderName?: string;
  discoveredSubscriptions: SubscriptionCandidate[];
  completedAt?: string;
}

export interface OnboardingState {
  currentStep: OnboardingStep;
  profession?: Profession;
  useCases: UseCase[];
  primaryGoal?: PrimaryGoal;
  paymentPreferences: PaymentPreference[];
  connectionStatus: FinancialConnectionStatus;
  connectedProviderName?: string;
  discoveredSubscriptions: SubscriptionCandidate[];
  onboardingCompleted: boolean;
  onboardingDismissed: boolean;
}
