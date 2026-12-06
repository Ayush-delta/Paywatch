import { Response, NextFunction } from "express";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "../config/db.js";
import { AuthenticatedRequest } from "../middlewares/auth.middleware.js";
import { clearRefreshCookie, parseCookies, hashToken } from "../utils.js";
import { entitlementService } from "../services/entitlement.service.js";
import { billingService } from "../services/billing/BillingService.js";

const updateProfileSchema = z.object({
  name: z.string().min(2).max(100),
  phoneNumber: z.string().optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters long")
    .regex(/\d/, "Password must contain at least one number")
    .regex(
      /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/,
      "Password must contain at least one special character"
    ),
});

export async function getEntitlementsHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.userId;
    const data = await entitlementService.getEntitlementsPayload(userId);
    return res.json({
      success: true,
      data,
    });
  } catch (e) {
    next(e);
  }
}

export async function getProfile(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.userId;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        stripeCustomerId: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    const entitlement = await entitlementService.getUserEntitlements(userId);
    const isPremium = entitlement.isPremium;

    const subscriptionCount = await prisma.subscription.count({
      where: { userId, status: { in: ["active", "paused", "past_due"] } },
    });

    return res.json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
        plan: entitlement.plan,
        planTier: entitlement.plan,
        subscriptionCount,
        subscriptionLimit: entitlement.subscriptionLimit,
        isPremium,
      },
    });
  } catch (e) {
    next(e);
  }
}

export async function updateProfile(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const validatedData = updateProfileSchema.parse(req.body);
    const data = await prisma.user.update({
      where: { id: req.user!.userId },
      data: {
        name: validatedData.name,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    await prisma.activity.create({
      data: {
        userId: data.id,
        type: "user",
        message: "Profile updated",
        meta: validatedData.phoneNumber
          ? { phoneNumber: validatedData.phoneNumber }
          : undefined,
      },
    });

    return res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}

export async function changePassword(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
    const userId = req.user!.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, passwordHash: true },
    });

    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValid) {
      return res
        .status(400)
        .json({ success: false, error: "Current password is incorrect" });
    }

    const newHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newHash },
    });

    await prisma.activity.create({
      data: {
        userId,
        type: "security",
        message: "Password changed successfully",
      },
    });

    return res.json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (e) {
    next(e);
  }
}

export async function listSessions(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const sessions = await prisma.userSession.findMany({
      where: {
        userId: req.user!.userId,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      select: {
        id: true,
        userAgent: true,
        ip: true,
        createdAt: true,
        lastUsedAt: true,
        expiresAt: true,
      },
      orderBy: { lastUsedAt: "desc" },
    });

    return res.json({ success: true, data: sessions });
  } catch (e) {
    next(e);
  }
}

export async function revokeSession(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    await prisma.userSession.updateMany({
      where: {
        id: req.params.id,
        userId: req.user!.userId,
      },
      data: { revokedAt: new Date() },
    });

    return res.json({ success: true, message: "Session revoked" });
  } catch (e) {
    next(e);
  }
}

export async function revokeAllSessions(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.userId;
    const cookies = parseCookies(req.headers.cookie);
    const activeRefreshToken = cookies.refreshToken;

    let excludeSessionId: string | null = null;
    if (activeRefreshToken) {
      const activeHash = hashToken(activeRefreshToken);
      const activeSession = await prisma.userSession.findUnique({
        where: { refreshTokenHash: activeHash },
        select: { id: true },
      });
      if (activeSession) {
        excludeSessionId = activeSession.id;
      }
    }

    const whereClause: any = {
      userId,
      revokedAt: null,
    };

    if (excludeSessionId) {
      whereClause.id = { not: excludeSessionId };
    }

    await prisma.userSession.updateMany({
      where: whereClause,
      data: { revokedAt: new Date() },
    });

    await prisma.activity.create({
      data: {
        userId,
        type: "security",
        message: "Revoked all other active sessions",
      },
    });

    return res.json({
      success: true,
      message: "All other sessions have been successfully revoked",
    });
  } catch (e) {
    next(e);
  }
}

export async function deleteAccount(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.userId;

    await billingService.cleanupUserBilling(userId);

    // Delete user which cascades all subscriptions, transactions, payment methods, sessions
    await prisma.user.delete({
      where: { id: userId },
    });

    clearRefreshCookie(res);

    return res.json({
      success: true,
      message: "Account and all associated personal data permanently erased",
    });
  } catch (e) {
    next(e);
  }
}

const supportTicketSchema = z.object({
  subject: z.string().trim().min(3, "Subject must be at least 3 characters").max(160),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(4000),
});

export async function submitSupportTicket(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user!.userId;
    const { subject, message } = supportTicketSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, email: true },
    });

    const activity = await prisma.activity.create({
      data: {
        userId,
        type: "support_ticket",
        message: `Support inquiry: ${subject}`,
        meta: {
          subject,
          message,
          userEmail: user?.email,
          submittedAt: new Date().toISOString(),
        },
      },
    });

    if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
      const supportEmail = process.env.SUPPORT_EMAIL || process.env.EMAIL_FROM;
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM,
          to: [supportEmail],
          reply_to: user?.email,
          subject: `[Paywatch Support #${activity.id.slice(-6).toUpperCase()}] ${subject}`,
          html: `<p><strong>From:</strong> ${user?.name || "User"} (${user?.email || userId})</p><p>${message}</p>`,
        }),
      }).catch(() => {});
    }

    return res.status(201).json({
      success: true,
      data: {
        ticketId: `PW-${activity.id.slice(-6).toUpperCase()}`,
        subject,
      },
      message: "Support inquiry submitted. We will reply via email.",
    });
  } catch (e) {
    next(e);
  }
}
