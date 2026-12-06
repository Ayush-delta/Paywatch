import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "./auth.middleware.js";

export const assertOwnership = (paramName: string = "userId") => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const resourceUserId = req.params[paramName] || req.body[paramName];
    const authenticatedUserId = req.user?.userId;

    if (!authenticatedUserId) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    if (resourceUserId && resourceUserId !== authenticatedUserId) {
      return res.status(403).json({
        success: false,
        error: "Forbidden: You do not have permission to access or modify this resource",
      });
    }

    next();
  };
};
