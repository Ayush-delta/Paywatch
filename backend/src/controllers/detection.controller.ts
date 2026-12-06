import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../middlewares/auth.middleware.js";
import { saveRecurringScores } from "../services/detection.service.js";

export async function recurringCandidates(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await saveRecurringScores(req.user!.userId);
    return res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}
