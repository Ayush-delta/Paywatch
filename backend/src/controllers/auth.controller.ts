import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../validators/auth.validator.js";
import { AuthService } from "../services/auth.service.js";
import { AuthenticatedRequest } from "../middlewares/auth.middleware.js";
import {
  clearRefreshCookie,
  getClientIp,
  parseCookies,
  setRefreshCookie,
} from "../utils.js";
import { prisma } from "../config/db.js";

export async function registerHandler(req: Request, res: Response) {
  try {
    const result = await AuthService.register(
      registerSchema.parse(req.body),
      req.get("user-agent"),
      getClientIp(req)
    );
    setRefreshCookie(res, result.refreshToken);
    return res
      .status(201)
      .json({ success: true, data: { token: result.accessToken, user: result.user } });
  } catch (error: any) {
    return res.status(400).json({ success: false, error: error.message });
  }
}

export async function loginHandler(req: Request, res: Response) {
  try {
    const result = await AuthService.login(
      loginSchema.parse(req.body),
      req.get("user-agent"),
      getClientIp(req)
    );
    setRefreshCookie(res, result.refreshToken);
    return res
      .status(200)
      .json({ success: true, data: { token: result.accessToken, user: result.user } });
  } catch (error: any) {
    return res.status(401).json({ success: false, error: error.message });
  }
}

export async function logoutHandler(req: AuthenticatedRequest, res: Response) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
  const cookies = parseCookies(req.headers.cookie);
  let jti: string | undefined;
  if (token && process.env.JWT_SECRET) {
    try {
      jti = (jwt.decode(token) as any)?.jti;
    } catch {}
  }
  await AuthService.logout(cookies.refreshToken, token, jti);
  clearRefreshCookie(res);
  return res.status(200).json({ success: true });
}

export async function refreshTokenHandler(req: Request, res: Response) {
  try {
    const token =
      parseCookies(req.headers.cookie).refreshToken || req.body?.refreshToken;
    if (!token)
      return res
        .status(401)
        .json({ success: false, error: "Refresh token required" });
    const result = await AuthService.refreshToken(
      token,
      req.get("user-agent"),
      getClientIp(req)
    );
    setRefreshCookie(res, result.refreshToken);
    return res
      .status(200)
      .json({ success: true, data: { token: result.accessToken } });
  } catch (error: any) {
    clearRefreshCookie(res);
    return res.status(401).json({ success: false, error: error.message });
  }
}

export async function meHandler(req: AuthenticatedRequest, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    select: { id: true, name: true, email: true, createdAt: true },
  });
  if (!user)
    return res.status(404).json({ success: false, error: "User not found" });
  return res.json({ success: true, data: user });
}

export async function forgotPasswordHandler(req: Request, res: Response) {
  const input = forgotPasswordSchema.parse(req.body);
  await AuthService.requestPasswordReset(input.email);
  return res.json({
    success: true,
    message: "If the account exists, password reset instructions have been sent.",
  });
}

export async function resetPasswordHandler(req: Request, res: Response) {
  const input = resetPasswordSchema.parse(req.body);
  await AuthService.resetPassword(input.token, input.password);
  return res.json({ success: true, message: "Password reset successfully" });
}
