import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  FinancialConnectionStatus,
  OnboardingState,
  OnboardingStep,
  PaymentPreference,
  PrimaryGoal,
  Profession,
  SubscriptionCandidate,
  UseCase,
} from "@/lib/types/onboarding";
import { analytics } from "@/lib/analytics";

interface OnboardingStoreActions {
  setStep: (step: OnboardingStep) => void;
  setProfession: (profession: Profession) => void;
  toggleUseCase: (useCase: UseCase) => void;
  setPrimaryGoal: (goal: PrimaryGoal) => void;
  togglePaymentPreference: (preference: PaymentPreference) => void;
  setConnectionStatus: (
    status: FinancialConnectionStatus,
    providerName?: string
  ) => void;
  setDiscoveredSubscriptions: (subs: SubscriptionCandidate[]) => void;
  toggleSubscriptionCandidate: (id: string) => void;
  ignoreSubscriptionCandidate: (id: string) => void;
  addAllDiscoveredSubscriptions: () => void;
  completeOnboarding: () => void;
  dismissOnboarding: () => void;
  resetOnboarding: () => void;
}

export type OnboardingStore = OnboardingState & OnboardingStoreActions;

const initialState: OnboardingState = {
  currentStep: "welcome",
  profession: undefined,
  useCases: ["subscription_tracking"],
  primaryGoal: "understand_spending",
  paymentPreferences: ["credit_card"],
  connectionStatus: "not_started",
  connectedProviderName: undefined,
  discoveredSubscriptions: [],
  onboardingCompleted: false,
  onboardingDismissed: false,
};

export const useOnboardingStore = create<OnboardingStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      setStep: (step: OnboardingStep) => {
        set({ currentStep: step });
      },

      setProfession: (profession: Profession) => {
        set({ profession });
        analytics.track("profession_selected", { profession });
      },

      toggleUseCase: (useCase: UseCase) => {
        const current = get().useCases;
        const exists = current.includes(useCase);
        let updated: UseCase[];
        if (exists) {
          // Keep at least one or allow empty toggle
          updated = current.filter((u) => u !== useCase);
        } else {
          updated = [...current, useCase];
        }
        set({ useCases: updated });
        analytics.track("use_cases_selected", { useCases: updated });
      },

      setPrimaryGoal: (primaryGoal: PrimaryGoal) => {
        set({ primaryGoal });
        analytics.track("primary_goal_selected", { primaryGoal });
      },

      togglePaymentPreference: (pref: PaymentPreference) => {
        const current = get().paymentPreferences;
        const exists = current.includes(pref);
        const updated = exists
          ? current.filter((p) => p !== pref)
          : [...current, pref];
        set({ paymentPreferences: updated });
        analytics.track("payment_preferences_selected", {
          paymentPreferences: updated,
        });
      },

      setConnectionStatus: (
        status: FinancialConnectionStatus,
        providerName?: string
      ) => {
        set({
          connectionStatus: status,
          connectedProviderName: providerName ?? get().connectedProviderName,
        });
        if (status === "completed") {
          analytics.track("connection_completed", { providerName });
        } else if (status === "failed") {
          analytics.track("connection_failed");
        }
      },

      setDiscoveredSubscriptions: (subs: SubscriptionCandidate[]) => {
        set({ discoveredSubscriptions: subs });
        analytics.track("subscription_discovery_completed", {
          count: subs.length,
        });
      },

      toggleSubscriptionCandidate: (id: string) => {
        const updated = get().discoveredSubscriptions.map((sub) => {
          if (sub.id === id) {
            const nextStatus: "added" | "pending" =
              sub.status === "added" ? "pending" : "added";
            if (nextStatus === "added") {
              analytics.track("subscription_added", {
                id: sub.id,
                name: sub.name,
              });
            }
            return { ...sub, status: nextStatus };
          }
          return sub;
        });
        set({ discoveredSubscriptions: updated });
      },

      ignoreSubscriptionCandidate: (id: string) => {
        const updated = get().discoveredSubscriptions.map((sub) =>
          sub.id === id ? { ...sub, status: "ignored" as const } : sub
        );
        set({ discoveredSubscriptions: updated });
      },

      addAllDiscoveredSubscriptions: () => {
        const updated = get().discoveredSubscriptions.map((sub) => ({
          ...sub,
          status: "added" as const,
        }));
        set({ discoveredSubscriptions: updated });
        analytics.track("subscription_added", {
          all: true,
          count: updated.length,
        });
      },

      completeOnboarding: () => {
        set({ onboardingCompleted: true, onboardingDismissed: false });
        analytics.track("onboarding_completed", {
          primaryGoal: get().primaryGoal,
          profession: get().profession,
          connectionStatus: get().connectionStatus,
        });
      },

      dismissOnboarding: () => {
        set({ onboardingDismissed: true });
        analytics.track("onboarding_skipped");
      },

      resetOnboarding: () => {
        set({ ...initialState });
      },
    }),
    {
      name: "paywatch-onboarding-v1",
      partialize: (state) => ({
        currentStep: state.currentStep,
        profession: state.profession,
        useCases: state.useCases,
        primaryGoal: state.primaryGoal,
        paymentPreferences: state.paymentPreferences,
        connectionStatus: state.connectionStatus,
        connectedProviderName: state.connectedProviderName,
        discoveredSubscriptions: state.discoveredSubscriptions,
        onboardingCompleted: state.onboardingCompleted,
        onboardingDismissed: state.onboardingDismissed,
      }),
    }
  )
);

export function getGoalLabel(goal?: PrimaryGoal): string {
  switch (goal) {
    case "reduce_recurring_spending":
      return "Reduce recurring spending";
    case "never_miss_renewals":
      return "Never miss a renewal";
    case "understand_spending":
      return "Know exactly what I'm paying for";
    case "find_forgotten_subscriptions":
      return "Find forgotten subscriptions";
    case "financial_visibility":
      return "Get a clearer picture of my finances";
    default:
      return "Understand my spending";
  }
}

export function getGoalEmphasis(goal?: PrimaryGoal): {
  headline: string;
  focusMetrics: string[];
} {
  switch (goal) {
    case "reduce_recurring_spending":
      return {
        headline: "Optimizing for savings & cost reduction",
        focusMetrics: [
          "Potential savings",
          "Price increases",
          "High-cost subscriptions",
          "Upcoming renewals",
        ],
      };
    case "never_miss_renewals":
      return {
        headline: "Optimizing for renewal alerts & schedules",
        focusMetrics: [
          "Upcoming payments",
          "Renewal timeline",
          "Reminder settings",
          "Calendar sync",
        ],
      };
    case "find_forgotten_subscriptions":
      return {
        headline: "Optimizing for discovery & dormant accounts",
        focusMetrics: [
          "Dormant subscriptions",
          "Duplicate services",
          "Trial expirations",
          "Audit flags",
        ],
      };
    case "financial_visibility":
    case "understand_spending":
    default:
      return {
        headline: "Optimizing for clear financial overview",
        focusMetrics: [
          "Monthly recurring spend",
          "Annual projected spend",
          "Category breakdown",
          "Payment breakdown",
        ],
      };
  }
}
