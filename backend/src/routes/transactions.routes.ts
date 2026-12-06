import { Router } from "express";
import {
  listTransactions,
  createTransaction,
} from "../controllers/transactions.controller.js";
import { requireFeature } from "../middlewares/entitlement.middleware.js";

const router = Router();
router.get("/", requireFeature("TRANSACTION_HISTORY"), listTransactions);
router.post("/", requireFeature("TRANSACTION_HISTORY"), createTransaction);

export default router;
