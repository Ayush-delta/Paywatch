import { Router } from "express";
import {
  getUserInvoicesHandler,
  downloadInvoicePdfHandler,
  getBillingSubscriptionHandler,
  createCheckoutHandler,
  verifyPaymentHandler,
  cancelSubscriptionHandler,
  reconcileSubscriptionHandler,
} from "../controllers/billing.controller.js";

const router = Router();

router.get("/subscription", getBillingSubscriptionHandler);
router.post("/checkout", createCheckoutHandler);
router.post("/verify", verifyPaymentHandler);
router.post("/subscription/cancel", cancelSubscriptionHandler);
router.post("/subscription/reconcile", reconcileSubscriptionHandler);

router.get("/invoices", getUserInvoicesHandler);
router.get("/invoices/:id/pdf", downloadInvoicePdfHandler);

export default router;

