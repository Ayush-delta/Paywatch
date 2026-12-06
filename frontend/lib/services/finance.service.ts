import { apiClient } from "@/lib/api-client";
import {
  FinancialConnectionStatus,
  SubscriptionCandidate,
} from "@/lib/types/onboarding";

export interface FinancialConnectionSession {
  sessionId: string;
  expiresAt: string;
  provider: "mock" | "account_aggregator" | "plaid" | "setu";
}

export interface FinancialConnectionResult {
  success: boolean;
  status: FinancialConnectionStatus;
  providerName?: string;
  errorMessage?: string;
  candidates?: SubscriptionCandidate[];
}

export interface IFinancialConnectionService {
  createConnectionSession(): Promise<FinancialConnectionSession>;
  getConnectionStatus(sessionId: string): Promise<FinancialConnectionStatus>;
  startConnection(): Promise<FinancialConnectionResult>;
  disconnectConnection(connectionId: string): Promise<void>;
  fetchDiscoveredSubscriptions(): Promise<SubscriptionCandidate[]>;
}

// Curated sample subscriptions for discovery flow
export const DEFAULT_DISCOVERED_CANDIDATES: SubscriptionCandidate[] = [
  {
    id: "cand-netflix",
    name: "Netflix",
    category: "Entertainment",
    cost: 649,
    currency: "INR",
    billingCycle: "monthly",
    confidencePercent: 98,
    status: "pending",
    icon: "N",
  },
  {
    id: "cand-spotify",
    name: "Spotify",
    category: "Entertainment",
    cost: 119,
    currency: "INR",
    billingCycle: "monthly",
    confidencePercent: 96,
    status: "pending",
    icon: "S",
  },
  {
    id: "cand-adobe",
    name: "Adobe Creative Cloud",
    category: "Software",
    cost: 1675,
    currency: "INR",
    billingCycle: "monthly",
    confidencePercent: 94,
    status: "pending",
    icon: "A",
  },
  {
    id: "cand-github",
    name: "GitHub Pro",
    category: "Software",
    cost: 330,
    currency: "INR",
    billingCycle: "monthly",
    confidencePercent: 92,
    status: "pending",
    icon: "G",
  },
  {
    id: "cand-amazon",
    name: "Amazon Prime",
    category: "Entertainment",
    cost: 1499,
    currency: "INR",
    billingCycle: "yearly",
    confidencePercent: 90,
    status: "pending",
    icon: "P",
  },
  {
    id: "cand-notion",
    name: "Notion Plus",
    category: "Productivity",
    cost: 820,
    currency: "INR",
    billingCycle: "monthly",
    confidencePercent: 88,
    status: "pending",
    icon: "N",
  },
  {
    id: "cand-google",
    name: "Google One (100 GB)",
    category: "Cloud Storage",
    cost: 130,
    currency: "INR",
    billingCycle: "monthly",
    confidencePercent: 95,
    status: "pending",
    icon: "G",
  },
];

class FinancialConnectionServiceImpl implements IFinancialConnectionService {
  private isMockEnabled(): boolean {
    return process.env.NEXT_PUBLIC_ENABLE_CONNECTION_MOCK === "true";
  }

  async createConnectionSession(): Promise<FinancialConnectionSession> {
    if (!this.isMockEnabled()) {
      try {
        // Backend integration boundary: will call actual account-aggregator session endpoint
        const res = await apiClient.post("/financial-connections/session");
        return res.data.data;
      } catch (err: any) {
        // Safe fallback indicating service boundary without faking success
        throw new Error(
          err.response?.data?.message ||
            "Direct financial account connection is not yet configured for this environment. Please add subscriptions manually."
        );
      }
    }

    // Isolated mock mode (only when explicitly enabled via NEXT_PUBLIC_ENABLE_CONNECTION_MOCK=true)
    return {
      sessionId: `mock_sess_${Date.now()}`,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      provider: "mock",
    };
  }

  async getConnectionStatus(sessionId: string): Promise<FinancialConnectionStatus> {
    if (!this.isMockEnabled()) {
      try {
        const res = await apiClient.get(`/financial-connections/status/${sessionId}`);
        return res.data.data.status;
      } catch {
        return "failed";
      }
    }

    return "completed";
  }

  async startConnection(): Promise<FinancialConnectionResult> {
    if (!this.isMockEnabled()) {
      try {
        const res = await apiClient.post("/financial-connections/connect");
        const rawCandidates = res.data.data?.candidates || [];
        const candidates: SubscriptionCandidate[] = rawCandidates.map((c: any) => ({
          id: c.id || `cand-${Math.random().toString(36).substring(2, 9)}`,
          name: c.name || "Subscription",
          category: c.category || "General",
          cost: typeof c.cost === "number" ? c.cost : (c.amountCents ? Math.round(c.amountCents / 100) : 0),
          currency: c.currency || "INR",
          billingCycle: c.billingCycle || c.frequency || "monthly",
          confidencePercent: c.confidencePercent ?? c.confidenceScore ?? 90,
          status: c.status || "pending",
          icon: c.icon || (c.name ? c.name.slice(0, 1).toUpperCase() : "S"),
        }));
        return {
          success: true,
          status: "connected",
          providerName: res.data.data?.providerName || "Verified Account",
          candidates,
        };
      } catch (err: any) {
        return {
          success: false,
          status: "failed",
          errorMessage:
            err.response?.data?.message ||
            "Account connection is currently unavailable. You can continue by adding subscriptions manually.",
        };
      }
    }

    // Mock mode resolution
    return {
      success: true,
      status: "completed",
      providerName: "Demo Financial Connection",
      candidates: DEFAULT_DISCOVERED_CANDIDATES,
    };
  }

  async disconnectConnection(connectionId: string): Promise<void> {
    if (!this.isMockEnabled()) {
      await apiClient.delete(`/financial-connections/${connectionId}`);
    }
  }

  async fetchDiscoveredSubscriptions(): Promise<SubscriptionCandidate[]> {
    if (!this.isMockEnabled()) {
      try {
        const res = await apiClient.get("/financial-connections/discovered");
        return res.data.data || [];
      } catch {
        return [];
      }
    }
    return DEFAULT_DISCOVERED_CANDIDATES;
  }
}

export const financialConnectionService: IFinancialConnectionService =
  new FinancialConnectionServiceImpl();
