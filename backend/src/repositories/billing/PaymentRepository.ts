import { Payment, IPayment, PaymentStatus } from "../../models/billing/Payment.js";
import { isMongoConnected } from "../../config/mongodb.js";

const memoryPayments = new Map<string, any>();

export class PaymentRepository {
  async findByProviderPaymentId(providerPaymentId: string): Promise<IPayment | null> {
    if (isMongoConnected()) {
      return Payment.findOne({ providerPaymentId }).exec();
    }
    return memoryPayments.get(providerPaymentId) || null;
  }

  async listByUserId(userId: string, limit = 20): Promise<IPayment[]> {
    if (isMongoConnected()) {
      return Payment.find({ userId })
        .sort({ createdAt: -1 })
        .limit(limit)
        .exec();
    }
    return Array.from(memoryPayments.values())
      .filter((p) => p.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);
  }

  async upsert(data: {
    userId: string;
    billingSubscriptionId?: string;
    billingCustomerId?: string;
    provider?: string;
    providerPaymentId: string;
    providerOrderId?: string;
    providerInvoiceId?: string;
    amountCents: number;
    currency?: string;
    status: PaymentStatus;
    paymentMethodType?: string;
    cardBrand?: string;
    cardLast4?: string;
    failureCode?: string;
    failureReason?: string;
    capturedAt?: Date;
    failedAt?: Date;
    refundedAt?: Date;
  }): Promise<IPayment> {
    if (isMongoConnected()) {
      return Payment.findOneAndUpdate(
        { providerPaymentId: data.providerPaymentId },
        { $set: data },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
      ).exec() as Promise<IPayment>;
    }

    const existing = memoryPayments.get(data.providerPaymentId) || {
      _id: `mem_pay_${Date.now()}`,
      createdAt: new Date(),
    };
    const updated = {
      ...existing,
      ...data,
      updatedAt: new Date(),
    };
    memoryPayments.set(data.providerPaymentId, updated);
    return updated as any;
  }

  async create(data: Parameters<PaymentRepository["upsert"]>[0]): Promise<IPayment> {
    return this.upsert(data);
  }
}

export const paymentRepository = new PaymentRepository();
