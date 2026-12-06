import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { prisma } from "../config/db.js";
import { redis } from "../config/redis.js";
import { RegisterInput, LoginInput } from "../validators/auth.validator.js";
import { hashToken } from "../utils.js";

function signAccess(user: { id: string; email: string }) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not configured");
  return jwt.sign(
    { userId: user.id, email: user.email },
    secret,
    { expiresIn: "15m", jwtid: crypto.randomUUID() }
  );
}

async function issueRefreshSession(userId: string, userAgent?: string, ip?: string) {
  const secret = process.env.JWT_REFRESH_SECRET;
  if (!secret) throw new Error("JWT_REFRESH_SECRET is not configured");
  const token = jwt.sign(
    { userId, sessionNonce: crypto.randomUUID() },
    secret,
    { expiresIn: "7d" }
  );
  await prisma.userSession.create({
    data: {
      userId,
      refreshTokenHash: hashToken(token),
      userAgent,
      ip,
      expiresAt: new Date(Date.now() + 7 * 86400000),
    },
  });
  return token;
}

export class AuthService {
  static async register(input: RegisterInput, userAgent?: string, ip?: string) {
    const email = input.email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new Error("User with this email already exists");
    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await prisma.user.create({
      data: {
        name: input.name.trim(),
        email,
        passwordHash,
        notificationPrefs: { create: {} },
        activities: {
          create: {
            type: "user",
            message: "Account created",
            ip,
            userAgent,
          },
        },
      },
      select: { id: true, name: true, email: true, createdAt: true },
    });
    return {
      user,
      accessToken: signAccess(user),
      refreshToken: await issueRefreshSession(user.id, userAgent, ip),
    };
  }

  static async login(input: LoginInput, userAgent?: string, ip?: string) {
    const email = input.email.toLowerCase().trim();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
      throw new Error("Invalid credentials");
    }
    await prisma.activity.create({
      data: {
        userId: user.id,
        type: "user",
        message: "Signed in",
        ip,
        userAgent,
      },
    });
    return {
      user: { id: user.id, name: user.name, email: user.email },
      accessToken: signAccess(user),
      refreshToken: await issueRefreshSession(user.id, userAgent, ip),
    };
  }

  static async revokeAccessToken(token: string, jti?: string, exp?: number) {
    const ttl = Math.max(
      1,
      (exp || Math.floor(Date.now() / 1000) + 900) - Math.floor(Date.now() / 1000)
    );
    await redis.setex(`revoked_token:${jti || token}`, ttl, "1");
  }

  static async logout(
    refreshToken: string | undefined,
    accessToken?: string,
    jti?: string
  ) {
    if (accessToken) await this.revokeAccessToken(accessToken, jti);
    if (refreshToken) {
      await prisma.userSession.updateMany({
        where: {
          refreshTokenHash: hashToken(refreshToken),
          revokedAt: null,
        },
        data: { revokedAt: new Date() },
      });
    }
  }

  static async requestPasswordReset(email: string) {
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });
    if (!user) return;
    const raw = crypto.randomBytes(32).toString("hex");
    await redis.setex(`password_reset:${hashToken(raw)}`, 3600, user.id);
    const appUrl = process.env.CLIENT_URL || "http://localhost:3000";
    const link = `${appUrl}/reset-password?token=${raw}`;
    if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM,
          to: [user.email],
          subject: "Reset your Paywatch password",
          html: `<p>Use this link to reset your password. It expires in 1 hour.</p><p><a href="${link}">Reset password</a></p>`,
        }),
      });
    } else if (process.env.NODE_ENV !== "production") {
      console.log(`[Password Reset - development] ${link}`);
    }
  }

  static async resetPassword(token: string, password: string) {
    const userId = await redis.get(`password_reset:${hashToken(token)}`);
    if (!userId) throw new Error("Invalid or expired reset token");
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.$transaction([
      prisma.user.update({ where: { id: userId }, data: { passwordHash } }),
      prisma.userSession.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
      prisma.activity.create({
        data: { userId, type: "security", message: "Password reset completed" },
      }),
    ]);
    await redis.del(`password_reset:${hashToken(token)}`);
  }

  static async refreshToken(token: string, userAgent?: string, ip?: string) {
    const secret = process.env.JWT_REFRESH_SECRET;
    if (!secret) throw new Error("JWT_REFRESH_SECRET is not configured");
    const decoded = jwt.verify(token, secret) as { userId: string };
    const hash = hashToken(token);
    const session = await prisma.userSession.findUnique({
      where: { refreshTokenHash: hash },
    });
    if (
      !session ||
      session.revokedAt ||
      session.expiresAt < new Date() ||
      session.userId !== decoded.userId
    ) {
      throw new Error("Invalid refresh session");
    }
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, name: true, email: true },
    });
    if (!user) throw new Error("User not found");
    await prisma.userSession.update({
      where: { id: session.id },
      data: { revokedAt: new Date(), lastUsedAt: new Date() },
    });
    const refreshToken = await issueRefreshSession(user.id, userAgent, ip);
    return { accessToken: signAccess(user), refreshToken };
  }
}
