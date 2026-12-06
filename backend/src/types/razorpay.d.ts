declare module "razorpay" {
  interface RazorpayOptions {
    key_id: string;
    key_secret: string;
    headers?: Record<string, string>;
  }

  interface SubscriptionCreateOptions {
    plan_id: string;
    total_count: number;
    quantity?: number;
    customer_notify?: 0 | 1;
    start_at?: number;
    expire_by?: number;
    addons?: Array<{ item: { name: string; amount: number; currency: string } }>;
    offer_id?: string;
    notes?: Record<string, string>;
  }

  interface OrderCreateOptions {
    amount: number;
    currency: string;
    receipt?: string;
    notes?: Record<string, string>;
    payment_capture?: 1 | 0;
  }

  interface CustomerCreateOptions {
    name: string;
    email: string;
    contact?: string;
    notes?: Record<string, string>;
    fail_existing?: 0 | 1;
  }

  interface PlanCreateOptions {
    period: "daily" | "weekly" | "monthly" | "yearly";
    interval: number;
    item: {
      name: string;
      amount: number;
      currency: string;
      description?: string;
    };
    notes?: Record<string, string>;
  }

  export default class Razorpay {
    constructor(options: RazorpayOptions);
    customers: {
      create(options: CustomerCreateOptions): Promise<any>;
      fetch(customerId: string): Promise<any>;
      edit(customerId: string, options: Partial<CustomerCreateOptions>): Promise<any>;
    };
    plans: {
      create(options: PlanCreateOptions): Promise<any>;
      fetch(planId: string): Promise<any>;
      all(options?: { count?: number; skip?: number }): Promise<any>;
    };
    subscriptions: {
      create(options: SubscriptionCreateOptions): Promise<any>;
      fetch(subscriptionId: string): Promise<any>;
      cancel(subscriptionId: string, cancelAtCycleEnd?: boolean): Promise<any>;
      pause(subscriptionId: string, options?: { pause_at?: "now" }): Promise<any>;
      resume(subscriptionId: string, options?: { resume_at?: "now" }): Promise<any>;
    };
    orders: {
      create(options: OrderCreateOptions): Promise<any>;
      fetch(orderId: string): Promise<any>;
    };
    payments: {
      fetch(paymentId: string): Promise<any>;
      capture(paymentId: string, amount: number, currency: string): Promise<any>;
    };
  }
}
