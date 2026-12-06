import { Router } from "express";
import {
  listNotifications,
  markNotificationRead,
  getPreferences,
  updatePreferences,
} from "../controllers/notifications.controller.js";

const router = Router();
router.get("/", listNotifications);
router.put("/:id/read", markNotificationRead);
router.get("/preferences", getPreferences);
router.put("/preferences", updatePreferences);

export default router;
