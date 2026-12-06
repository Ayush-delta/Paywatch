import { Router } from "express";
import { activityHandler } from "../controllers/activity.controller.js";
import { dashboardHandler } from "../controllers/dashboard.controller.js";
import { insightsHandler } from "../controllers/insights.controller.js";
import { recurringCandidates } from "../controllers/detection.controller.js";
import { requireFeature } from "../middlewares/entitlement.middleware.js";

const router = Router();

router.get("/dashboard", dashboardHandler);
router.get("/activity", activityHandler);
router.get("/insights", requireFeature("ADVANCED_INSIGHTS"), insightsHandler);
router.get(
  "/detection/recurring-candidates",
  requireFeature("RECURRING_DETECTION"),
  recurringCandidates
);

export default router;
