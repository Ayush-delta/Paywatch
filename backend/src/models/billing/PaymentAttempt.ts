import mongoose, { Schema, Document } from "mongoose";

export interface IPaymentAttempt extends Document {
  paymentId: string;
  userId: string;
  providerPaymentId?: string;
  attemptNumber: number;
  status: string;
  failureCode?: string;
  failureMessage?: string;
  attemptedAt: Date;
  createdAt: Date;
}

const PaymentAttemptSchema = new Schema<IPaymentAttempt>(
  {
    paymentId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    providerPaymentId: { type: String },
    attemptNumber: { type: Number, required: true, default: 1 },
    status: { type: String, required: true },
    failureCode: { type: String },
    failureMessage: { type: String },
    attemptedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    collection: "payment_attempts",
  }
);

PaymentAttemptSchema.index({ paymentId: 1, attemptNumber: 1 });
PaymentAttemptSchema.index({ userId: 1, createdAt: -1 });

export const PaymentAttempt =
  mongoose.models.PaymentAttempt ||
  mongoose.model<IPaymentAttempt>("PaymentAttempt", PaymentAttemptSchema);

export default PaymentAttempt;
