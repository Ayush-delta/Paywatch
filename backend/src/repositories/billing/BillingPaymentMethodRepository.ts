import {
  BillingPaymentMethod,
  IBillingPaymentMethod,
} from "../../models/billing/BillingPaymentMethod.js";
import { isMongoConnected } from "../../config/mongodb.js";

const memoryPaymentMethods = new Map<string, any[]>();

export class BillingPaymentMethodRepository {
  async listByUserId(userId: string): Promise<IBillingPaymentMethod[]> {
    if (isMongoConnected()) {
      return BillingPaymentMethod.find({ userId }).sort({ isDefault: -1, createdAt: -1 }).exec();
    }
    return memoryPaymentMethods.get(userId) || [];
  }

  async findDefaultByUserId(userId: string): Promise<IBillingPaymentMethod | null> {
    if (isMongoConnected()) {
      return BillingPaymentMethod.findOne({ userId, isDefault: true }).exec();
    }
    const list = memoryPaymentMethods.get(userId) || [];
    return list.find((pm) => pm.isDefault) || list[0] || null;
  }

  async upsert(data: {
    userId: string;
    billingCustomerId?: string;
    provider?: string;
    providerPaymentMethodId?: string;
    type?: "CARD" | "UPI" | "NETBANKING" | "WALLET" | "OTHER";
    brand?: string;
    last4?: string;
    expiryMonth?: number;
    expiryYear?: number;
    isDefault?: boolean;
  }): Promise<IBillingPaymentMethod> {
    if (isMongoConnected()) {
      if (data.isDefault) {
        await BillingPaymentMethod.updateMany({ userId: data.userId }, { $set: { isDefault: false } });
      }
      return BillingPaymentMethod.create(data);
    }

    const list = memoryPaymentMethods.get(data.userId) || [];
    if (data.isDefault) {
      list.forEach((pm) => (pm.isDefault = false));
    }
    const created = {
      _id: `mem_pm_${Date.now()}`,
      ...data,
      isDefault: data.isDefault !== undefined ? data.isDefault : list.length === 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    list.push(created);
    memoryPaymentMethods.set(data.userId, list);
    return created as any;
  }

  async deleteByUserId(userId: string): Promise<void> {
    if (isMongoConnected()) {
      await BillingPaymentMethod.deleteMany({ userId }).exec();
      return;
    }
    memoryPaymentMethods.delete(userId);
  }
}

export const billingPaymentMethodRepository = new BillingPaymentMethodRepository();
