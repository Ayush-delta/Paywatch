import { BillingEvent, IBillingEvent } from "../../models/billing/BillingEvent.js";
import { isMongoConnected } from "../../config/mongodb.js";

const memoryEvents: any[] = [];

export class BillingEventRepository {
  async record(data: {
    userId: string;
    billingSubscriptionId?: string;
    paymentId?: string;
    eventType: string;
    metadata?: Record<string, any>;
    createdAt?: Date;
  }): Promise<IBillingEvent> {
    if (isMongoConnected()) {
      return BillingEvent.create({
        ...data,
        createdAt: data.createdAt || new Date(),
      });
    }

    const created = {
      _id: `mem_ev_${Date.now()}_${Math.random()}`,
      ...data,
      createdAt: data.createdAt || new Date(),
    };
    memoryEvents.push(created);
    return created as any;
  }

  async create(data: Parameters<BillingEventRepository["record"]>[0]): Promise<IBillingEvent> {
    return this.record(data);
  }

  async listByUserId(userId: string, limit = 50): Promise<IBillingEvent[]> {
    if (isMongoConnected()) {
      return BillingEvent.find({ userId })
        .sort({ createdAt: -1 })
        .limit(limit)
        .exec();
    }
    return memoryEvents
      .filter((e) => e.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);
  }
}

export const billingEventRepository = new BillingEventRepository();
