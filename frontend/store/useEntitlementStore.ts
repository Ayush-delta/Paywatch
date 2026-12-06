import { create } from "zustand";
import { apiClient } from "@/lib/api-client";
import { EntitlementsApiResponse, FeatureKey } from "@/lib/types/entitlements";

interface EntitlementState {
  entitlements: EntitlementsApiResponse | null;
  isLoading: boolean;
  error: string | null;
  fetchEntitlements: () => Promise<EntitlementsApiResponse | null>;
  hasFeature: (feature: FeatureKey) => boolean;
  isPremium: () => boolean;
  clear: () => void;
}

const DEFAULT_FREE_ENTITLEMENTS: EntitlementsApiResponse = {
  tier: "FREE",
  isPremium: false,
  limits: { trackedSubscriptions: 4 },
  features: {
    subscriptionTracking: true,
    upcomingCalendar: false,
    transactionHistory: false,
    recurringDetection: false,
    advancedInsights: false,
  },
};

export const useEntitlementStore = create<EntitlementState>((set, get) => ({
  entitlements: null,
  isLoading: true,
  error: null,

  fetchEntitlements: async () => {
    try {
      set({ isLoading: true, error: null });
      const res = await apiClient.get("/users/entitlements");
      const data: EntitlementsApiResponse = res.data?.data || DEFAULT_FREE_ENTITLEMENTS;
      set({ entitlements: data, isLoading: false, error: null });
      return data;
    } catch (err: any) {
      // If error or unauthenticated, fallback gracefully
      const status = err.response?.status;
      if (status === 401) {
        set({ entitlements: null, isLoading: false, error: null });
        return null;
      }
      set({
        entitlements: DEFAULT_FREE_ENTITLEMENTS,
        isLoading: false,
        error: err.message || "Failed to load entitlements",
      });
      return DEFAULT_FREE_ENTITLEMENTS;
    }
  },

  hasFeature: (feature: FeatureKey) => {
    const ent = get().entitlements;
    if (!ent) return false;
    if (ent.isPremium) return true;

    switch (feature) {
      case "SUBSCRIPTION_TRACKING":
        return ent.features.subscriptionTracking;
      case "UPCOMING_CALENDAR":
        return ent.features.upcomingCalendar;
      case "TRANSACTION_HISTORY":
        return ent.features.transactionHistory;
      case "RECURRING_DETECTION":
        return ent.features.recurringDetection;
      case "ADVANCED_INSIGHTS":
        return ent.features.advancedInsights;
      default:
        return false;
    }
  },

  isPremium: () => {
    return Boolean(get().entitlements?.isPremium);
  },

  clear: () => {
    set({ entitlements: null, isLoading: false, error: null });
  },
}));

