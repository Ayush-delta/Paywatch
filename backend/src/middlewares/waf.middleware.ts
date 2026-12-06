import { Request, Response, NextFunction } from "express";
import { prisma } from "../config/db.js";
import { getClientIp } from "../utils.js";

const suspicious = [
  /<script\b/i,
  /javascript:/i,
  /union\s+select/i,
  /drop\s+table/i,
  /sleep\s*\(/i,
  /\.\.[\\/]/,
];

function scan(value: unknown): boolean {
  if (typeof value === "string") return suspicious.some((pattern) => pattern.test(value));
  if (Array.isArray(value)) return value.some(scan);
  if (value && typeof value === "object") return Object.values(value).some(scan);
  return false;
}

export async function wafInspection(req: Request, res: Response, next: NextFunction) {
  if (scan(req.originalUrl) || scan(req.body) || scan(req.query)) {
    const userId = (req as any).user?.userId;
    await prisma.securityEvent.create({
      data: {
        userId,
        type: "waf_block",
        severity: "high",
        message: "Suspicious request blocked by application WAF inspection",
        ip: getClientIp(req),
        userAgent: req.get("user-agent"),
        metadata: { path: req.path, method: req.method },
      },
    }).catch(() => undefined);
    return res.status(403).json({ success: false, error: "Request blocked" });
  }
  next();
}
