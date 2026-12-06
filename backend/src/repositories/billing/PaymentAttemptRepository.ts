import { PaymentAttempt, IPaymentAttempt } from "../../models/billing/PaymentAttempt.js";
import { isMongoConnected } from "../../config/mongodb.js";

const memoryAttempts: any[] = [];

export class PaymentAttemptRepository {
  async record(data: {
    paymentId: string;
    userId: string;
    providerPaymentId?: string;
    attemptNumber?: number;
    status: string;
    failureCode?: string;
    failureMessage?: string;
    attemptedAt?: Date;
  }): Promise<IPaymentAttempt> {
    if (isMongoConnected()) {
      return PaymentAttempt.create({
        ...data,
        attemptNumber: data.attemptNumber || 1,
        attemptedAt: data.attemptedAt || new Date(),
      });
    }

    const created = {
      _id: `mem_att_${Date.now()}_${Math.random()}`,
      ...data,
      attemptNumber: data.attemptNumber || 1,
      attemptedAt: data.attemptedAt || new Date(),
      createdAt: new Date(),
    };
    memoryAttempts.push(created);
    return created as any;
  }

  async create(data: Parameters<PaymentAttemptRepository["record"]>[0]): Promise<IPaymentAttempt> {
    return this.record(data);
  }

  async listByPaymentId(paymentId: string): Promise<IPaymentAttempt[]> {
    if (isMongoConnected()) {
      return PaymentAttempt.find({ paymentId })
        .sort({ attemptNumber: 1 })
        .exec();
    }
    return memoryAttempts.filter((a) => a.paymentId === paymentId);
  }
}

export const paymentAttemptRepository = new PaymentAttemptRepository();
