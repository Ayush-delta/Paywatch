import { Router } from "express";
import {
  getProfile,
  getEntitlementsHandler,
  updateProfile,
  changePassword,
  listSessions,
  revokeSession,
  revokeAllSessions,
  deleteAccount,
  submitSupportTicket,
} from "../controllers/users.controller.js";

const router = Router();

// Entitlements
router.get("/entitlements", getEntitlementsHandler);

// Profile
router.get("/me", getProfile);
router.put("/me", updateProfile);
router.delete("/me", deleteAccount);

// Password
router.put("/password", changePassword);
router.post("/change-password", changePassword);

// Sessions
router.get("/sessions", listSessions);
router.post("/sessions/revoke-all", revokeAllSessions);
router.delete("/sessions/:id", revokeSession);

// Support
router.post("/support", submitSupportTicket);

export default router;
