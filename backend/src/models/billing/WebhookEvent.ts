import mongoose, { Schema, Document } from "mongoose";

export interface IWebhookEvent extends Document {
  provider: "RAZORPAY" | string;
  providerEventId: string;
  eventType: string;
  payloadHash?: string;
  status: "received" | "processed" | "failed";
  attempts: number;
  receivedAt: Date;
  processedAt?: Date;
  failureReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const WebhookEventSchema = new Schema<IWebhookEvent>(
  {
    provider: { type: String, required: true, default: "RAZORPAY" },
    providerEventId: { type: String, required: true, index: true },
    eventType: { type: String, required: true },
    payloadHash: { type: String },
    status: {
      type: String,
      required: true,
      enum: ["received", "processed", "failed"],
      default: "received",
      index: true,
    },
    attempts: { type: Number, required: true, default: 1 },
    receivedAt: { type: Date, default: Date.now },
    processedAt: { type: Date },
    failureReason: { type: String },
  },
  {
    timestamps: true,
    collection: "webhook_events",
  }
);

WebhookEventSchema.index({ provider: 1, providerEventId: 1 }, { unique: true });
WebhookEventSchema.index({ status: 1, createdAt: -1 });

export const WebhookEvent =
  mongoose.models.WebhookEvent ||
  mongoose.model<IWebhookEvent>("WebhookEvent", WebhookEventSchema);

export default WebhookEvent;
