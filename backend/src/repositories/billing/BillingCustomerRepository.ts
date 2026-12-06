import { BillingCustomer, IBillingCustomer } from "../../models/billing/BillingCustomer.js";
import { isMongoConnected } from "../../config/mongodb.js";

// In-memory fallback cache for development/testing when MongoDB is running in offline mode
const memoryCustomers = new Map<string, any>();

export class BillingCustomerRepository {
  async findByUserId(userId: string): Promise<IBillingCustomer | null> {
    if (isMongoConnected()) {
      return BillingCustomer.findOne({ userId }).exec();
    }
    return memoryCustomers.get(userId) || null;
  }

  async findByProviderCustomerId(
    provider: string,
    providerCustomerId: string
  ): Promise<IBillingCustomer | null> {
    if (isMongoConnected()) {
      return BillingCustomer.findOne({ provider, providerCustomerId }).exec();
    }
    for (const cust of memoryCustomers.values()) {
      if (cust.provider === provider && cust.providerCustomerId === providerCustomerId) {
        return cust;
      }
    }
    return null;
  }

  async upsert(data: {
    userId: string;
    provider: string;
    providerCustomerId: string;
    email?: string;
    currency?: string;
  }): Promise<IBillingCustomer> {
    if (isMongoConnected()) {
      return BillingCustomer.findOneAndUpdate(
        { userId: data.userId },
        { $set: data },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
      ).exec() as Promise<IBillingCustomer>;
    }

    const existing = memoryCustomers.get(data.userId) || {
      _id: `mem_cust_${Date.now()}`,
      createdAt: new Date(),
    };
    const updated = {
      ...existing,
      ...data,
      updatedAt: new Date(),
    };
    memoryCustomers.set(data.userId, updated);
    return updated as any;
  }

  async deleteByUserId(userId: string): Promise<void> {
    if (isMongoConnected()) {
      await BillingCustomer.deleteMany({ userId }).exec();
      return;
    }
    memoryCustomers.delete(userId);
  }
}

export const billingCustomerRepository = new BillingCustomerRepository();
