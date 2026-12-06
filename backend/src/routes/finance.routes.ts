import { Router } from "express";
import {
  listFinancialConnections,
  syncFinancialConnection,
  disconnectFinancialConnection,
  getConnectedDataSummary,
  createConnectionSession,
  getConnectionStatus,
  startConnection,
  getDiscoveredCandidates,
} from "../controllers/finance.controller.js";
import { requireFeature } from "../middlewares/entitlement.middleware.js";

const router = Router();

router.get("/summary", getConnectedDataSummary);
router.get(
  "/discovered",
  requireFeature("RECURRING_DETECTION"),
  getDiscoveredCandidates
);
router.post("/session", createConnectionSession);
router.get("/status/:sessionId", getConnectionStatus);
router.post("/connect", startConnection);
router.get("/", listFinancialConnections);
router.post("/:id/sync", syncFinancialConnection);
router.delete("/:id", disconnectFinancialConnection);

export default router;

