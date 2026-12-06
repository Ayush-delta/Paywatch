import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { redis } from "../config/redis.js";

export interface AuthenticatedRequest extends Request {
  user?: { userId: string; email?: string; jti?: string };
}

export const authenticate = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) return res.status(401).json({ success: false, error: "Unauthorized" });
    const token = header.slice(7);
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("JWT_SECRET is not configured");
    const decoded = jwt.verify(token, secret) as { userId: string; email?: string; jti?: string; exp?: number };
    const revoked = await redis.get(`revoked_token:${decoded.jti || token}`);
    if (revoked) return res.status(401).json({ success: false, error: "Session revoked" });
    req.user = { userId: decoded.userId, email: decoded.email, jti: decoded.jti };
    next();
  } catch {
    return res.status(401).json({ success: false, error: "Unauthorized: Invalid or expired token" });
  }
};
