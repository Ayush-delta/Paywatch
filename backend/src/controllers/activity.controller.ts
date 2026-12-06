import { Response, NextFunction } from "express";
import { prisma } from "../config/db.js";
import { AuthenticatedRequest } from "../middlewares/auth.middleware.js";

export async function activityHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 30));
    const data = await prisma.activity.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}
