import { Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../config/db.js";
import { AuthenticatedRequest } from "../middlewares/auth.middleware.js";

const notificationPrefSchema = z.object({
  renewal7Days: z.boolean().optional(),
  renewal5Days: z.boolean().optional(),
  renewal2Days: z.boolean().optional(),
  renewal1Day: z.boolean().optional(),
  emailEnabled: z.boolean().optional(),
  pushEnabled: z.boolean().optional(),
});

export async function listNotifications(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await prisma.notification.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

export async function markNotificationRead(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    await prisma.notification.updateMany({
      where: {
        id: req.params.id,
        userId: req.user!.userId,
      },
      data: { readAt: new Date() },
    });
    return res.json({ success: true });
  } catch (e) {
    next(e);
  }
}

export async function getPreferences(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await prisma.notificationPreference.upsert({
      where: { userId: req.user!.userId },
      create: { userId: req.user!.userId },
      update: {},
    });
    return res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

export async function updatePreferences(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const validated = notificationPrefSchema.parse(req.body);
    const data = await prisma.notificationPreference.upsert({
      where: { userId: req.user!.userId },
      create: {
        userId: req.user!.userId,
        ...validated,
      },
      update: validated,
    });
    return res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}
