import { WebhookEvent, IWebhookEvent } from "../../models/billing/WebhookEvent.js";
import { isMongoConnected } from "../../config/mongodb.js";

const memoryWebhookEvents = new Map<string, any>();

export class WebhookEventRepository {
  private makeKey(provider: string, providerEventId: string): string {
    return `${provider}:${providerEventId}`;
  }

  async find(provider: string, providerEventId: string): Promise<IWebhookEvent | null> {
    if (isMongoConnected()) {
      return WebhookEvent.findOne({ provider, providerEventId }).exec();
    }
    return memoryWebhookEvents.get(this.makeKey(provider, providerEventId)) || null;
  }

  async recordReceived(
    param1: string | { provider: string; providerEventId: string; eventType: string; payloadHash?: string },
    param2?: string,
    param3?: string,
    param4?: string
  ): Promise<{ event: IWebhookEvent; isDuplicate: boolean }> {
    let provider: string;
    let providerEventId: string;
    let eventType: string;
    let payloadHash: string | undefined;

    if (typeof param1 === "object") {
      provider = param1.provider;
      providerEventId = param1.providerEventId;
      eventType = param1.eventType;
      payloadHash = param1.payloadHash;
    } else {
      provider = param1;
      providerEventId = param2!;
      eventType = param3!;
      payloadHash = param4;
    }

    if (isMongoConnected()) {
      const existing = await WebhookEvent.findOne({ provider, providerEventId }).exec();
      if (existing) {
        if (existing.status === "processed") {
          return { event: existing, isDuplicate: true };
        }
        existing.attempts += 1;
        await existing.save();
        return { event: existing, isDuplicate: false };
      }

      const created = await WebhookEvent.create({
        provider,
        providerEventId,
        eventType,
        payloadHash,
        status: "received",
        attempts: 1,
        receivedAt: new Date(),
      });
      return { event: created, isDuplicate: false };
    }

    const key = this.makeKey(provider, providerEventId);
    const existing = memoryWebhookEvents.get(key);
    if (existing) {
      if (existing.status === "processed") {
        return { event: existing, isDuplicate: true };
      }
      existing.attempts += 1;
      return { event: existing, isDuplicate: false };
    }

    const created = {
      _id: `mem_wh_${Date.now()}_${Math.random()}`,
      provider,
      providerEventId,
      eventType,
      payloadHash,
      status: "received",
      attempts: 1,
      receivedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    memoryWebhookEvents.set(key, created);
    return { event: created as any, isDuplicate: false };
  }

  async markProcessed(providerOrId: string, providerEventId?: string): Promise<void> {
    if (isMongoConnected()) {
      const filter = providerEventId
        ? { provider: providerOrId, providerEventId }
        : { _id: providerOrId };
      await WebhookEvent.updateOne(
        filter,
        { $set: { status: "processed", processedAt: new Date() } }
      ).exec();
      return;
    }

    if (providerEventId) {
      const key = this.makeKey(providerOrId, providerEventId);
      const existing = memoryWebhookEvents.get(key);
      if (existing) {
        existing.status = "processed";
        existing.processedAt = new Date();
      }
    } else {
      // Find by id in memory
      for (const ev of memoryWebhookEvents.values()) {
        if (ev._id === providerOrId || ev.id === providerOrId) {
          ev.status = "processed";
          ev.processedAt = new Date();
          break;
        }
      }
    }
  }

  async markFailed(
    providerOrId: string,
    failureReasonOrEventId: string,
    maybeReason?: string
  ): Promise<void> {
    const isThreeArg = Boolean(maybeReason);
    const provider = isThreeArg ? providerOrId : undefined;
    const providerEventId = isThreeArg ? failureReasonOrEventId : undefined;
    const failureReason = isThreeArg ? maybeReason! : failureReasonOrEventId;

    if (isMongoConnected()) {
      const filter = provider && providerEventId
        ? { provider, providerEventId }
        : { _id: providerOrId };
      await WebhookEvent.updateOne(
        filter,
        { $set: { status: "failed", failureReason } }
      ).exec();
      return;
    }

    if (provider && providerEventId) {
      const key = this.makeKey(provider, providerEventId);
      const existing = memoryWebhookEvents.get(key);
      if (existing) {
        existing.status = "failed";
        existing.failureReason = failureReason;
      }
    } else {
      for (const ev of memoryWebhookEvents.values()) {
        if (ev._id === providerOrId || ev.id === providerOrId) {
          ev.status = "failed";
          ev.failureReason = failureReason;
          break;
        }
      }
    }
  }
}

export const webhookEventRepository = new WebhookEventRepository();
