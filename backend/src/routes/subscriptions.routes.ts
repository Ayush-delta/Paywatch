import { Router } from "express";
import {
  getSubscriptionsHandler,
  getSubscriptionByIdHandler,
  createSubscriptionHandler,
  updateSubscriptionHandler,
  cancelSubscriptionHandler,
  pauseSubscriptionHandler,
  upcomingRenewalsHandler,
} from "../controllers/subscriptions.controller.js";
import { requireFeature } from "../middlewares/entitlement.middleware.js";

const router = Router();
router.get(
  "/upcoming-renewals",
  requireFeature("UPCOMING_CALENDAR"),
  upcomingRenewalsHandler
);
router.get("/", getSubscriptionsHandler);
router.get("/:id", getSubscriptionByIdHandler);
router.post("/", createSubscriptionHandler);
router.put("/:id", updateSubscriptionHandler);
router.put("/:id/cancel", cancelSubscriptionHandler);
router.put("/:id/pause", pauseSubscriptionHandler);

export default router;
