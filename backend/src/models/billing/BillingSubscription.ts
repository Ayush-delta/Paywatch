import mongoose, { Schema, Document } from "mongoose";

export type BillingSubscriptionStatus =
  | "TRIALING"
  | "ACTIVE"
  | "PAST_DUE"
  | "PAUSED"
  | "CANCELLED"
  | "EXPIRED"
  | "INCOMPLETE";

export interface IBillingSubscription extends Document {
  userId: string;
  billingCustomerId: string;
  provider: "RAZORPAY" | string;
  providerSubscriptionId: string;
  planId: string;
  status: BillingSubscriptionStatus;
  providerStatus: string;
  amountCents: number;
  currency: string;
  currentPeriodStart?: Date;
  currentPeriodEnd?: Date;
  cancelAtPeriodEnd: boolean;
  cancelledAt?: Date;
  endedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const BillingSubscriptionSchema = new Schema<IBillingSubscription>(
  {
    userId: { type: String, required: true, index: true },
    billingCustomerId: { type: String, required: true },
    provider: { type: String, required: true, default: "RAZORPAY" },
    providerSubscriptionId: { type: String, required: true, unique: true, index: true },
    planId: { type: String, required: true, default: "PREMIUM_MONTHLY" },
    status: {
      type: String,
      required: true,
      enum: ["TRIALING", "ACTIVE", "PAST_DUE", "PAUSED", "CANCELLED", "EXPIRED", "INCOMPLETE"],
      default: "INCOMPLETE",
    },
    providerStatus: { type: String, default: "created" },
    amountCents: { type: Number, required: true, default: 29900 },
    currency: { type: String, required: true, default: "INR" },
    currentPeriodStart: { type: Date },
    currentPeriodEnd: { type: Date, index: true },
    cancelAtPeriodEnd: { type: Boolean, default: false },
    cancelledAt: { type: Date },
    endedAt: { type: Date },
  },
  {
    timestamps: true,
    collection: "billing_subscriptions",
  }
);

BillingSubscriptionSchema.index({ provider: 1, providerSubscriptionId: 1 }, { unique: true });
BillingSubscriptionSchema.index({ userId: 1, status: 1 });
BillingSubscriptionSchema.index({ userId: 1, currentPeriodEnd: 1 });

export const BillingSubscription =
  mongoose.models.BillingSubscription ||
  mongoose.model<IBillingSubscription>("BillingSubscription", BillingSubscriptionSchema);

export default BillingSubscription;
