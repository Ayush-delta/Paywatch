import mongoose, { Schema, Document } from "mongoose";

export interface IBillingEvent extends Document {
  userId: string;
  billingSubscriptionId?: string;
  paymentId?: string;
  eventType: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

const BillingEventSchema = new Schema<IBillingEvent>(
  {
    userId: { type: String, required: true, index: true },
    billingSubscriptionId: { type: String, index: true },
    paymentId: { type: String },
    eventType: { type: String, required: true, index: true },
    metadata: { type: Schema.Types.Mixed },
    createdAt: { type: Date, default: Date.now, index: true },
  },
  {
    timestamps: false,
    collection: "billing_events",
  }
);

BillingEventSchema.index({ userId: 1, createdAt: -1 });
BillingEventSchema.index({ billingSubscriptionId: 1, createdAt: -1 });

export const BillingEvent =
  mongoose.models.BillingEvent ||
  mongoose.model<IBillingEvent>("BillingEvent", BillingEventSchema);

export default BillingEvent;
