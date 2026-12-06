import { Request, Response, NextFunction } from "express";
import { prisma } from "../config/db.js";
import { getClientIp } from "../utils.js";

export function audit(type: string, message: string) {
  return async (req: Request, _res: Response, next: NextFunction) => {
    resAudit(req, type, message).catch(() => undefined);
    next();
  };
}

export async function resAudit(req: Request, type: string, message: string, meta?: Record<string, unknown>) {
  const userId = (req as any).user?.userId;
  await prisma.activity.create({
    data: {
      userId,
      type,
      message,
      meta: (meta as any) ?? undefined,
      ip: getClientIp(req),
      userAgent: req.get("user-agent"),
    },
  });
}
