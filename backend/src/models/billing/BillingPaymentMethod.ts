import mongoose, { Schema, Document } from "mongoose";

export interface IBillingPaymentMethod extends Document {
  userId: string;
  billingCustomerId?: string;
  provider: "RAZORPAY" | string;
  providerPaymentMethodId?: string;
  type: "CARD" | "UPI" | "NETBANKING" | "WALLET" | "OTHER";
  brand?: string;
  last4?: string;
  expiryMonth?: number;
  expiryYear?: number;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BillingPaymentMethodSchema = new Schema<IBillingPaymentMethod>(
  {
    userId: { type: String, required: true, index: true },
    billingCustomerId: { type: String, index: true },
    provider: { type: String, required: true, default: "RAZORPAY" },
    providerPaymentMethodId: { type: String },
    type: {
      type: String,
      required: true,
      enum: ["CARD", "UPI", "NETBANKING", "WALLET", "OTHER"],
      default: "CARD",
    },
    brand: { type: String },
    last4: { type: String },
    expiryMonth: { type: Number },
    expiryYear: { type: Number },
    isDefault: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    collection: "billing_payment_methods",
  }
);

BillingPaymentMethodSchema.index({ userId: 1, isDefault: 1 });

export const BillingPaymentMethod =
  mongoose.models.BillingPaymentMethod ||
  mongoose.model<IBillingPaymentMethod>("BillingPaymentMethod", BillingPaymentMethodSchema);

export default BillingPaymentMethod;
