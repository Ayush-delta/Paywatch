import { Response, NextFunction } from "express";
import { prisma } from "../config/db.js";
import { AuthenticatedRequest } from "../middlewares/auth.middleware.js";
import { clearRefreshCookie } from "../utils.js";
import { billingService } from "../services/billing/BillingService.js";

export async function exportUserData(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.userId;

    const [
      user,
      subscriptions,
      transactions,
      paymentMethods,
      notifications,
      notificationPrefs,
      activities,
    ] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true, email: true, createdAt: true },
      }),
      prisma.subscription.findMany({
        where: { userId },
        include: { invoices: true, events: true },
      }),
      prisma.transaction.findMany({
        where: { userId },
        orderBy: { transactionDate: "desc" },
        take: 1000,
      }),
      prisma.paymentMethod.findMany({
        where: { userId },
        select: {
          id: true,
          brand: true,
          last4: true,
          expiryMonth: true,
          expiryYear: true,
          isDefault: true,
          createdAt: true,
        },
      }),
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 200,
      }),
      prisma.notificationPreference.findUnique({
        where: { userId },
      }),
      prisma.activity.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 200,
      }),
    ]);

    const exportPayload = {
      exportedAt: new Date().toISOString(),
      generator: "Paywatch Data Privacy Service v1.0",
      user,
      notificationPreferences: notificationPrefs,
      subscriptions,
      transactions,
      paymentMethods,
      notifications,
      activityLog: activities,
    };

    res.setHeader("Content-Type", "application/json");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="paywatch-data-export-${new Date().toISOString().slice(0, 10)}.json"`
    );
    return res.json({
      success: true,
      data: exportPayload,
      message: "Data export archive generated successfully",
    });
  } catch (e) {
    next(e);
  }
}

export async function requestAccountDeletion(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.userId;

    await billingService.cleanupUserBilling(userId);

    await prisma.user.delete({
      where: { id: userId },
    });

    clearRefreshCookie(res);

    return res.json({
      success: true,
      message: "All personal account records, transactions, and subscriptions have been permanently erased.",
    });
  } catch (e) {
    next(e);
  }
}
