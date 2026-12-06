import mongoose, { Schema, Document } from "mongoose";

export interface IBillingCustomer extends Document {
  userId: string;
  provider: "RAZORPAY" | string;
  providerCustomerId: string;
  email?: string;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}

const BillingCustomerSchema = new Schema<IBillingCustomer>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    provider: { type: String, required: true, default: "RAZORPAY" },
    providerCustomerId: { type: String, required: true },
    email: { type: String },
    currency: { type: String, default: "INR" },
  },
  {
    timestamps: true,
    collection: "billing_customers",
  }
);

BillingCustomerSchema.index({ provider: 1, providerCustomerId: 1 }, { unique: true });

export const BillingCustomer =
  mongoose.models.BillingCustomer ||
  mongoose.model<IBillingCustomer>("BillingCustomer", BillingCustomerSchema);

export default BillingCustomer;
