export interface CreateCustomerParams {
  id: string;
  name: string;
  email: string;
  contact?: string;
}

export interface CreateSubscriptionParams {
  customerId?: string;
  planId?: string;
  totalCount?: number;
  notes?: Record<string, string>;
}

export interface CreateOrderParams {
  amountCents: number;
  currency: string;
  receipt: string;
  notes?: Record<string, string>;
}

export interface VerifyPaymentParams {
  orderId?: string;
  subscriptionId?: string;
  paymentId: string;
  signature: string;
}

export interface IBillingProvider {
  createCustomer(params: CreateCustomerParams): Promise<{ customerId: string }>;
  getOrCreatePlan?(params?: { amountCents?: number; currency?: string; name?: string }): Promise<string>;
  createSubscription(
    params: CreateSubscriptionParams
  ): Promise<{ subscriptionId: string; keyId: string; amountCents: number; currency: string; planId?: string }>;
  createOrder(
    params: CreateOrderParams
  ): Promise<{ orderId: string; keyId: string; amountCents: number; currency: string }>;
  fetchPayment(paymentId: string): Promise<any>;
  fetchSubscription(subscriptionId: string): Promise<any>;
  cancelSubscription(subscriptionId: string, atPeriodEnd?: boolean): Promise<any>;
  pauseSubscription?(subscriptionId: string): Promise<any>;
  resumeSubscription?(subscriptionId: string): Promise<any>;
  verifyPaymentSignature(params: VerifyPaymentParams): boolean;
  verifyWebhookSignature(rawBody: string, signature: string): boolean;
}
