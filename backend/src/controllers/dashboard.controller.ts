import { Response, NextFunction } from "express";
import { prisma } from "../config/db.js";
import { AuthenticatedRequest } from "../middlewares/auth.middleware.js";

function monthlyCost(cents: number, frequency: string) {
  switch (frequency) {
    case "weekly":
      return (cents * 52) / 12;
    case "quarterly":
      return cents / 3;
    case "yearly":
      return cents / 12;
    default:
      return cents;
  }
}

export async function dashboardHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.userId;
    const savings = await prisma.savingsEvent.aggregate({
      where: { userId },
      _sum: { amountCents: true },
    });

    const active = await prisma.subscription.findMany({
      where: { userId, status: "active" },
      orderBy: { renewalDate: "asc" },
      take: 200,
      select: {
        id: true,
        name: true,
        priceCents: true,
        currency: true,
        frequency: true,
        category: true,
        renewalDate: true,
        paymentMethod: true,
      },
    });

    const totalMonthlyCents = active.reduce(
      (sum, s) => sum + monthlyCost(s.priceCents, s.frequency),
      0
    );

    const upcoming = active
      .filter((s) => s.renewalDate <= new Date(Date.now() + 30 * 86400000))
      .slice(0, 8);

    const categoryMap = new Map<string, number>();
    for (const s of active) {
      categoryMap.set(
        s.category,
        (categoryMap.get(s.category) || 0) + monthlyCost(s.priceCents, s.frequency)
      );
    }

    const categoryBreakdown = [...categoryMap.entries()]
      .map(([category, amountCents]) => ({ category, amountCents }))
      .sort((a, b) => b.amountCents - a.amountCents);

    const since = new Date();
    since.setMonth(since.getMonth() - 6);

    const transactions = await prisma.transaction.findMany({
      where: { userId, transactionDate: { gte: since } },
      select: { amountCents: true, transactionDate: true },
      orderBy: { transactionDate: "asc" },
      take: 5000,
    });

    const monthlyTrendMap = new Map<string, number>();
    for (const t of transactions) {
      const key = `${t.transactionDate.getFullYear()}-${String(
        t.transactionDate.getMonth() + 1
      ).padStart(2, "0")}`;
      monthlyTrendMap.set(key, (monthlyTrendMap.get(key) || 0) + t.amountCents);
    }

    const insights = [] as Array<{
      type: string;
      title: string;
      message: string;
    }>;

    if (active.length > 0) {
      insights.push({
        type: "summary",
        title: "Recurring commitments",
        message: `You have ${active.length} active recurring subscriptions costing about ${(
          totalMonthlyCents / 100
        ).toFixed(2)} per month.`,
      });
    }

    if (categoryBreakdown[0]) {
      insights.push({
        type: "category",
        title: `${categoryBreakdown[0].category} is your largest category`,
        message: `It represents ${Math.round(
          (categoryBreakdown[0].amountCents / Math.max(1, totalMonthlyCents)) * 100
        )}% of recurring spend.`,
      });
    }

    return res.json({
      success: true,
      data: {
        summary: {
          activeSubscriptions: active.length,
          monthlyRecurringCents: Math.round(totalMonthlyCents),
          annualRecurringCents: Math.round(totalMonthlyCents * 12),
          lifetimeSavingsCents: savings._sum.amountCents || 0,
          upcoming30DayCents: upcoming.reduce((s, x) => s + x.priceCents, 0),
        },
        upcoming,
        categoryBreakdown,
        monthlyTrend: [...monthlyTrendMap.entries()].map(
          ([month, amountCents]) => ({ month, amountCents })
        ),
        insights,
      },
    });
  } catch (e) {
    next(e);
  }
}
