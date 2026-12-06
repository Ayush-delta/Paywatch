import mongoose, { Schema, Document } from "mongoose";

export type PaymentStatus =
  | "CREATED"
  | "AUTHORIZED"
  | "CAPTURED"
  | "FAILED"
  | "REFUNDED";

export interface IPayment extends Document {
  userId: string;
  billingSubscriptionId?: string;
  billingCustomerId?: string;
  provider: "RAZORPAY" | string;
  providerPaymentId: string;
  providerOrderId?: string;
  providerInvoiceId?: string;
  amountCents: number;
  currency: string;
  status: PaymentStatus;
  paymentMethodType?: string;
  cardBrand?: string;
  cardLast4?: string;
  failureCode?: string;
  failureReason?: string;
  capturedAt?: Date;
  failedAt?: Date;
  refundedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    userId: { type: String, required: true, index: true },
    billingSubscriptionId: { type: String, index: true },
    billingCustomerId: { type: String },
    provider: { type: String, required: true, default: "RAZORPAY" },
    providerPaymentId: { type: String, required: true, unique: true, index: true },
    providerOrderId: { type: String, index: true },
    providerInvoiceId: { type: String },
    amountCents: { type: Number, required: true },
    currency: { type: String, required: true, default: "INR" },
    status: {
      type: String,
      required: true,
      enum: ["CREATED", "AUTHORIZED", "CAPTURED", "FAILED", "REFUNDED"],
      default: "CREATED",
      index: true,
    },
    paymentMethodType: { type: String },
    cardBrand: { type: String },
    cardLast4: { type: String },
    failureCode: { type: String },
    failureReason: { type: String },
    capturedAt: { type: Date },
    failedAt: { type: Date },
    refundedAt: { type: Date },
  },
  {
    timestamps: true,
    collection: "payments",
  }
);

PaymentSchema.index({ provider: 1, providerPaymentId: 1 }, { unique: true });
PaymentSchema.index({ userId: 1, createdAt: -1 });
PaymentSchema.index({ billingSubscriptionId: 1, createdAt: -1 });

export const Payment =
  mongoose.models.Payment || mongoose.model<IPayment>("Payment", PaymentSchema);

export default Payment;
