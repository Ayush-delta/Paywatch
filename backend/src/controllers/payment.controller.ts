import { Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../config/db.js";
import { AuthenticatedRequest } from "../middlewares/auth.middleware.js";

const schema = z.object({
  brand: z.string().min(2).max(30),
  last4: z.string().regex(/^\d{4}$/),
  expiryMonth: z.number().int().min(1).max(12),
  expiryYear: z.number().int().min(2024).max(2100),
  razorpayTokenId: z.string().optional(), // Razorpay saved-card token (replaces old stripePaymentMethodId)
});

export async function listPaymentMethods(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await prisma.paymentMethod.findMany({
      where: { userId: req.user!.userId },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        brand: true,
        last4: true,
        expiryMonth: true,
        expiryYear: true,
        isDefault: true,
        createdAt: true,
      },
    });
    return res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

export async function createPaymentMethod(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const input = schema.parse(req.body);
    const userId = req.user!.userId;
    const count = await prisma.paymentMethod.count({ where: { userId } });
    const data = await prisma.$transaction(async (tx) => {
      const pm = await tx.paymentMethod.create({
        data: { ...input, userId, isDefault: count === 0 },
      });
      if (pm.isDefault) {
        await tx.paymentMethod.updateMany({
          where: { userId, id: { not: pm.id } },
          data: { isDefault: false },
        });
      }
      await tx.activity.create({
        data: {
          userId,
          type: "user",
          message: `Added ${pm.brand} ending in ${pm.last4}`,
        },
      });
      return pm;
    });
    return res.status(201).json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

export async function setDefaultPaymentMethod(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.userId;
    const id = req.params.id;
    const pm = await prisma.paymentMethod.findFirst({ where: { id, userId } });
    if (!pm)
      return res
        .status(404)
        .json({ success: false, error: "Payment method not found" });
    await prisma.$transaction([
      prisma.paymentMethod.updateMany({
        where: { userId },
        data: { isDefault: false },
      }),
      prisma.paymentMethod.update({
        where: { id },
        data: { isDefault: true },
      }),
    ]);
    return res.json({ success: true });
  } catch (e) {
    next(e);
  }
}

export async function deletePaymentMethod(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.userId;
    const pm = await prisma.paymentMethod.findFirst({
      where: { id: req.params.id, userId },
    });
    if (!pm)
      return res
        .status(404)
        .json({ success: false, error: "Payment method not found" });
    const used = await prisma.subscription.count({
      where: {
        userId,
        paymentMethodId: pm.id,
        status: { in: ["active", "paused", "past_due"] },
      },
    });
    if (used)
      return res.status(409).json({
        success: false,
        error: "Payment method is attached to an active subscription",
      });
    await prisma.paymentMethod.delete({ where: { id: pm.id } });
    if (pm.isDefault) {
      const nextPm = await prisma.paymentMethod.findFirst({
        where: { userId },
        orderBy: { createdAt: "desc" },
      });
      if (nextPm) {
        await prisma.paymentMethod.update({
          where: { id: nextPm.id },
          data: { isDefault: true },
        });
      }
    }
    return res.json({ success: true });
  } catch (e) {
    next(e);
  }
}
