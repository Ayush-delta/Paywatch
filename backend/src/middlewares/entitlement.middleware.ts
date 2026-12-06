import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "./auth.middleware.js";
import { entitlementService, FeatureKey } from "../services/entitlement.service.js";

/**
 * Reusable entitlement authorization middleware.
 * Returns HTTP 403 with UPGRADE_REQUIRED code if user lacks the feature entitlement.
 */
export function requireFeature(feature: FeatureKey) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ success: false, error: "Unauthorized" });
      }

      const hasAccess = await entitlementService.hasFeature(userId, feature);
      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          code: "UPGRADE_REQUIRED",
          message: "This feature requires Paywatch Premium.",
          feature,
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

