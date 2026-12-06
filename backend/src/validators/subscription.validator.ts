import { z } from "zod";

const frequency = z.enum(["weekly", "monthly", "quarterly", "yearly"]);
const status = z.enum(["active", "past_due", "canceled", "paused"]);

export const createSubscriptionSchema = z.object({
  planId: z.string().optional(),
  name: z.string().min(2).max(120),
  priceCents: z.number().int().positive(),
  currency: z.string().length(3).default("INR"),
  frequency: frequency.default("monthly"),
  category: z.string().min(1).max(50).default("Other"),
  paymentMethod: z.string().max(80).optional(),
  paymentMethodId: z.string().optional(),
  startDate: z.coerce.date().optional(),
  renewalDate: z.coerce.date().optional(),
});

export const updateSubscriptionSchema = z.object({
  planId: z.string().nullable().optional(),
  name: z.string().min(2).max(120).optional(),
  priceCents: z.number().int().positive().optional(),
  currency: z.string().length(3).optional(),
  frequency: frequency.optional(),
  category: z.string().min(1).max(50).optional(),
  paymentMethod: z.string().max(80).nullable().optional(),
  paymentMethodId: z.string().nullable().optional(),
  status: status.optional(),
  renewalDate: z.coerce.date().optional(),
});

export type CreateSubscriptionInput = z.infer<typeof createSubscriptionSchema>;
export type UpdateSubscriptionInput = z.infer<typeof updateSubscriptionSchema>;
