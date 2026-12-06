import { Response, NextFunction } from "express";
import { prisma } from "../config/db.js";
import { AuthenticatedRequest } from "../middlewares/auth.middleware.js";
import {
  createSubscriptionSchema,
  updateSubscriptionSchema,
} from "../validators/subscription.validator.js";
import { addFrequency } from "../utils.js";
import { entitlementService } from "../services/entitlement.service.js";

const include = { plan: true, paymentMethodRef: true } as const;

export async function getSubscriptionsHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.userId;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const status =
      typeof req.query.status === "string" ? req.query.status : undefined;
    const category =
      typeof req.query.category === "string" ? req.query.category : undefined;
    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : undefined;

    const where: any = {
      userId,
      ...(status ? { status } : {}),
      ...(category ? { category } : {}),
      ...(search ? { name: { contains: search, mode: "insensitive" } } : {}),
    };

    const entitlement = await entitlementService.getUserEntitlements(userId);
    const isPremium = entitlement.isPremium;

    const [data, total, activeCount] = await prisma.$transaction([
      prisma.subscription.findMany({
        where,
        include,
        orderBy: { renewalDate: "asc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.subscription.count({ where }),
      prisma.subscription.count({
        where: { userId, status: { in: ["active", "paused", "past_due"] } },
      }),
    ]);

    return res.json({
      success: true,
      data,
      pagination: { page, limit, total, hasNext: page * limit < total },
      tier: {
        isPremium,
        limit: entitlement.subscriptionLimit,
        activeCount,
      },
    });
  } catch (e) {
    next(e);
  }
}

export async function getSubscriptionByIdHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await prisma.subscription.findFirst({
      where: { id: req.params.id, userId: req.user!.userId },
      include: {
        ...include,
        invoices: { orderBy: { createdAt: "desc" }, take: 20 },
        events: { orderBy: { createdAt: "desc" }, take: 50 },
      },
    });

    if (!data)
      return res
        .status(404)
        .json({ success: false, error: "Subscription not found" });

    return res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

export async function createSubscriptionHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const input = createSubscriptionSchema.parse(req.body);
    const userId = req.user!.userId;

    // Enforce 4-subscription limit for Free users (unlimited for Premium) via MongoDB EntitlementService
    const entitlement = await entitlementService.getUserEntitlements(userId);
    const isPremium = entitlement.isPremium;

    if (!isPremium) {
      const activeCount = await prisma.subscription.count({
        where: {
          userId,
          status: { in: ["active", "paused", "past_due"] },
        },
      });

      if (activeCount >= 4) {
        return res.status(403).json({
          success: false,
          code: "FREE_PLAN_LIMIT_REACHED",
          error:
            "Free plan is limited to 4 subscriptions. Upgrade to Paywatch Premium for unlimited subscriptions.",
          limit: 4,
          current: activeCount,
        });
      }
    }

    if (input.paymentMethodId) {
      const pm = await prisma.paymentMethod.findFirst({
        where: { id: input.paymentMethodId, userId },
      });
      if (!pm)
        return res
          .status(400)
          .json({ success: false, error: "Invalid payment method" });
    }

    const start = input.startDate || new Date();
    const renewal = input.renewalDate || addFrequency(start, input.frequency);

    const data = await prisma.$transaction(async (tx) => {
      const sub = await tx.subscription.create({
        data: {
          userId,
          planId: input.planId,
          name: input.name,
          priceCents: input.priceCents,
          currency: input.currency,
          frequency: input.frequency,
          category: input.category,
          paymentMethod: input.paymentMethod,
          paymentMethodId: input.paymentMethodId,
          status: "active",
          startDate: start,
          renewalDate: renewal,
          currentPeriodEnd: renewal,
        },
        include,
      });

      await tx.subscriptionEvent.create({
        data: {
          subscriptionId: sub.id,
          type: "created",
          newValue: sub as any,
        },
      });

      await tx.activity.create({
        data: {
          userId,
          type: "subscription",
          message: `Subscription created: ${sub.name}`,
          meta: { subscriptionId: sub.id },
        },
      });

      return sub;
    });

    return res.status(201).json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

export async function updateSubscriptionHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const input = updateSubscriptionSchema.parse(req.body);
    const existing = await prisma.subscription.findFirst({
      where: { id: req.params.id, userId: req.user!.userId },
    });

    if (!existing)
      return res
        .status(404)
        .json({ success: false, error: "Subscription not found" });

    if (input.paymentMethodId) {
      const pm = await prisma.paymentMethod.findFirst({
        where: { id: input.paymentMethodId, userId: req.user!.userId },
      });
      if (!pm)
        return res
          .status(400)
          .json({ success: false, error: "Invalid payment method" });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const sub = await tx.subscription.update({
        where: { id: existing.id },
        data: input as any,
        include,
      });

      await tx.subscriptionEvent.create({
        data: {
          subscriptionId: sub.id,
          type: "updated",
          previousValue: existing as any,
          newValue: sub as any,
        },
      });

      await tx.activity.create({
        data: {
          userId: req.user!.userId,
          type: "subscription",
          message: `Subscription updated: ${sub.name}`,
          meta: { subscriptionId: sub.id },
        },
      });

      return sub;
    });

    return res.json({ success: true, data: updated });
  } catch (e) {
    next(e);
  }
}

export async function cancelSubscriptionHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const existing = await prisma.subscription.findFirst({
      where: { id: req.params.id, userId: req.user!.userId },
    });

    if (!existing)
      return res
        .status(404)
        .json({ success: false, error: "Subscription not found" });

    const updated = await prisma.$transaction(async (tx) => {
      const sub = await tx.subscription.update({
        where: { id: existing.id },
        data: { status: "canceled" },
      });

      await tx.subscriptionEvent.create({
        data: {
          subscriptionId: sub.id,
          type: "canceled",
          previousValue: { status: existing.status },
          newValue: { status: "canceled" },
        },
      });

      await tx.activity.create({
        data: {
          userId: req.user!.userId,
          type: "subscription",
          message: `Subscription canceled: ${existing.name}`,
          meta: { subscriptionId: existing.id },
        },
      });

      const monthly =
        existing.frequency === "weekly"
          ? (existing.priceCents * 52) / 12
          : existing.frequency === "quarterly"
          ? existing.priceCents / 3
          : existing.frequency === "yearly"
          ? existing.priceCents / 12
          : existing.priceCents;

      await tx.savingsEvent.create({
        data: {
          userId: req.user!.userId,
          subscriptionId: existing.id,
          amountCents: Math.round(monthly * 12),
          reason: `Canceled ${existing.name}`,
        },
      });

      return sub;
    });

    return res.json({ success: true, data: updated });
  } catch (e) {
    next(e);
  }
}

export async function pauseSubscriptionHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const existing = await prisma.subscription.findFirst({
      where: { id: req.params.id, userId: req.user!.userId },
    });

    if (!existing)
      return res
        .status(404)
        .json({ success: false, error: "Subscription not found" });

    const status = existing.status === "paused" ? "active" : "paused";

    const updated = await prisma.$transaction(async (tx) => {
      const sub = await tx.subscription.update({
        where: { id: existing.id },
        data: { status },
      });

      await tx.subscriptionEvent.create({
        data: {
          subscriptionId: sub.id,
          type: status === "paused" ? "paused" : "resumed",
          previousValue: { status: existing.status },
          newValue: { status },
        },
      });

      await tx.activity.create({
        data: {
          userId: req.user!.userId,
          type: "subscription",
          message: `${status === "paused" ? "Paused" : "Resumed"} subscription: ${
            existing.name
          }`,
          meta: { subscriptionId: existing.id },
        },
      });

      return sub;
    });

    return res.json({ success: true, data: updated });
  } catch (e) {
    next(e);
  }
}

export async function upcomingRenewalsHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const days = Math.min(90, Math.max(1, Number(req.query.days) || 30));
    const now = new Date();
    const end = new Date(now);
    end.setDate(end.getDate() + days);

    const data = await prisma.subscription.findMany({
      where: {
        userId: req.user!.userId,
        status: "active",
        renewalDate: { gte: now, lte: end },
      },
      include,
      orderBy: { renewalDate: "asc" },
      take: 100,
    });

    return res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}
