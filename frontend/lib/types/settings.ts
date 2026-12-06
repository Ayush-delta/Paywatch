export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phoneNumber?: string;
  createdAt?: string;
}

export interface LinkedAccount {
  id: string;
  institutionName: string;
  accountType?: string;
  mask: string;
  lastSyncedAt?: string;
  status?: string;
  hiddenFromTracking?: boolean;
}

export interface ConnectedDataSummary {
  connectedAccounts: number;
  connectedAccountsCount?: number;
  accounts: {
    id: string;
    name?: string;
    institutionName?: string;
    mask: string;
  }[];
  transactionCount: number;
  subscriptionCount: number;
  upcomingPaymentCount: number;
  lastSyncedAt?: string;
}

export interface DataPermission {
  id: string;
  name: string;
  title?: string;
  description: string;
  status?: "ACTIVE" | "INACTIVE" | string;
  granted?: boolean;
}

export interface NotificationPreferences {
  upcomingRenewal?: boolean;
  renewal7Days?: boolean;
  renewal5Days?: boolean;
  renewal2Days?: boolean;
  renewal1Day?: boolean;
  paymentFailed?: boolean;
  priceChange?: boolean;
  newPaymentDetected?: boolean;
  newRecurringDetected?: boolean;
  emailEnabled?: boolean;
  pushEnabled?: boolean;
  inAppEnabled?: boolean;
}

export interface SecuritySession {
  id: string;
  device?: string;
  browser?: string;
  os?: string;
  userAgent?: string;
  ip?: string;
  createdAt?: string;
  lastActiveAt: string;
  lastUsedAt?: string;
  expiresAt?: string;
  isCurrent?: boolean;
}

export interface LoginActivity {
  id: string;
  event: string;
  status: "SUCCESS" | "FAILED" | string;
  device: string;
  ip: string;
  timestamp: string;
  type?: string;
  message?: string;
  createdAt?: string;
}

export interface CheckoutSessionData {
  orderId?: string;
  subscriptionId?: string;
  keyId: string;
  amountCents: number;
  currency: string;
  customerName: string;
  customerEmail: string;
  customerContact?: string;
  planId: string;
  isSubscription: boolean;
}

export interface PaymentVerificationPayload {
  razorpay_payment_id: string;
  razorpay_order_id?: string;
  razorpay_subscription_id?: string;
  razorpay_signature: string;
}

export interface BillingSubscription {
  planId?: string;
  planName?: string;
  plan?: "FREE" | "PRO" | "PREMIUM" | string;
  amount?: number;
  amountCents?: number;
  priceFormatted?: string;
  currency?: string;
  interval?: string;
  billingCycle?: "monthly" | "yearly";
  nextBillingDate?: string;
  cancelAtPeriodEnd?: boolean;
  subscriptionLimit?: number | null;
  status?: "active" | "canceled" | "cancelled" | "past_due" | "expired" | string;
  features?: string[];
  paymentMethod?: {
    brand: string;
    last4: string;
    expiry: string;
  };
}

export interface BillingInvoice {
  id: string;
  invoiceNumber: string;
  number?: string;
  date: string;
  amount: number;
  amountFormatted?: string;
  status: "paid" | "open" | "void" | string;
  pdfUrl?: string;
  pdfAvailable?: boolean;
}
