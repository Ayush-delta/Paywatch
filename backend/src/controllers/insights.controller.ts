import { Response, NextFunction } from "express";
import { prisma } from "../config/db.js";
import { AuthenticatedRequest } from "../middlewares/auth.middleware.js";

function calculateMonthlyCost(cents: number, frequency: string): number {
  if (frequency === "weekly") return (cents * 52) / 12;
  if (frequency === "quarterly") return cents / 3;
  if (frequency === "yearly") return cents / 12;
  return cents;
}

export async function insightsHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const subs = await prisma.subscription.findMany({
      where: {
        userId: req.user!.userId,
        status: "active",
      },
      select: {
        id: true,
        name: true,
        priceCents: true,
        frequency: true,
        category: true,
        renewalDate: true,
      },
    });

    const opportunities: any[] = [];
    const byCategory = new Map<string, typeof subs>();

    subs.forEach((s) => {
      const arr = byCategory.get(s.category) || [];
      arr.push(s);
      byCategory.set(s.category, arr);
    });

    for (const [category, items] of byCategory) {
      if (items.length >= 3) {
        opportunities.push({
          type: "duplicate_category",
          category,
          title: `Review ${category} subscriptions`,
          message: `You have ${items.length} recurring services in ${category}.`,
          potentialMonthlyCents: Math.round(
            items
              .slice(1)
              .reduce(
                (acc, s) => acc + calculateMonthlyCost(s.priceCents, s.frequency),
                0
              )
          ),
        });
      }
    }

    const priceChanges = await prisma.subscriptionEvent.findMany({
      where: {
        subscription: { userId: req.user!.userId },
        type: "updated",
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    for (const e of priceChanges) {
      const oldPrice = (e.previousValue as any)?.priceCents;
      const newPrice = (e.newValue as any)?.priceCents;

      if (
        typeof oldPrice === "number" &&
        typeof newPrice === "number" &&
        newPrice > oldPrice
      ) {
        opportunities.push({
          type: "price_increase",
          title: "A subscription became more expensive",
          message: `Price increased from ${(oldPrice / 100).toFixed(2)} to ${(
            newPrice / 100
          ).toFixed(2)}.`,
          potentialMonthlyCents: newPrice - oldPrice,
        });
      }
    }

    return res.json({
      success: true,
      data: {
        opportunities: opportunities.slice(0, 20),
        activeSubscriptions: subs.length,
      },
    });
  } catch (e) {
    next(e);
  }
}
