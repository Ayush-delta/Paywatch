import {
  BillingSubscription,
  IBillingSubscription,
  BillingSubscriptionStatus,
} from "../../models/billing/BillingSubscription.js";
import { isMongoConnected } from "../../config/mongodb.js";

const memorySubscriptions = new Map<string, any>();

export class BillingSubscriptionRepository {
  async findByUserId(userId: string): Promise<IBillingSubscription | null> {
    if (isMongoConnected()) {
      return BillingSubscription.findOne({ userId })
        .sort({ updatedAt: -1 })
        .exec();
    }
    const userSubs = Array.from(memorySubscriptions.values()).filter(
      (s) => s.userId === userId
    );
    if (userSubs.length === 0) return null;
    return userSubs.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )[0];
  }

  async findActiveByUserId(userId: string): Promise<IBillingSubscription | null> {
    const now = new Date();
    if (isMongoConnected()) {
      return BillingSubscription.findOne({
        userId,
        status: { $in: ["ACTIVE", "TRIALING"] },
        $or: [
          { currentPeriodEnd: { $gte: now } },
          { currentPeriodEnd: { $exists: false } },
        ],
      })
        .sort({ updatedAt: -1 })
        .exec();
    }

    const active = Array.from(memorySubscriptions.values()).find(
      (s) =>
        s.userId === userId &&
        (s.status === "ACTIVE" || s.status === "TRIALING") &&
        (!s.currentPeriodEnd || new Date(s.currentPeriodEnd) >= now)
    );
    return active || null;
  }

  async findByProviderSubscriptionId(
    providerSubscriptionId: string
  ): Promise<IBillingSubscription | null> {
    if (isMongoConnected()) {
      return BillingSubscription.findOne({ providerSubscriptionId }).exec();
    }
    return memorySubscriptions.get(providerSubscriptionId) || null;
  }

  async upsert(data: {
    userId: string;
    billingCustomerId: string;
    provider?: string;
    providerSubscriptionId: string;
    planId?: string;
    status: BillingSubscriptionStatus;
    providerStatus?: string;
    amountCents: number;
    currency?: string;
    currentPeriodStart?: Date;
    currentPeriodEnd?: Date;
    cancelAtPeriodEnd?: boolean;
    cancelledAt?: Date;
    endedAt?: Date;
  }): Promise<IBillingSubscription> {
    if (isMongoConnected()) {
      return BillingSubscription.findOneAndUpdate(
        { providerSubscriptionId: data.providerSubscriptionId },
        { $set: data },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
      ).exec() as Promise<IBillingSubscription>;
    }

    const existing = memorySubscriptions.get(data.providerSubscriptionId) || {
      _id: `mem_sub_${Date.now()}`,
      createdAt: new Date(),
    };
    const updated = {
      ...existing,
      ...data,
      updatedAt: new Date(),
    };
    memorySubscriptions.set(data.providerSubscriptionId, updated);
    return updated as any;
  }

  async updateStatus(
    providerSubscriptionId: string,
    status: BillingSubscriptionStatus,
    providerStatus?: string,
    meta?: Partial<IBillingSubscription>
  ): Promise<IBillingSubscription | null> {
    const updatePayload: any = {
      status,
      ...(providerStatus ? { providerStatus } : {}),
      ...(meta || {}),
    };

    if (isMongoConnected()) {
      return BillingSubscription.findOneAndUpdate(
        { providerSubscriptionId },
        { $set: updatePayload },
        { returnDocument: "after" }
      ).exec();
    }

    const existing = memorySubscriptions.get(providerSubscriptionId);
    if (!existing) return null;
    const updated = {
      ...existing,
      ...updatePayload,
      updatedAt: new Date(),
    };
    memorySubscriptions.set(providerSubscriptionId, updated);
    return updated as any;
  }

  async create(data: {
    userId: string;
    billingCustomerId?: string;
    provider?: string;
    providerSubscriptionId: string;
    planId?: string;
    status: BillingSubscriptionStatus;
    providerStatus?: string;
    amountCents: number;
    currency?: string;
    currentPeriodStart?: Date;
    currentPeriodEnd?: Date;
    cancelAtPeriodEnd?: boolean;
    cancelledAt?: Date;
    endedAt?: Date;
  }): Promise<IBillingSubscription> {
    return this.upsert({
      ...data,
      billingCustomerId: data.billingCustomerId || "default_customer",
    });
  }
}

export const billingSubscriptionRepository = new BillingSubscriptionRepository();
