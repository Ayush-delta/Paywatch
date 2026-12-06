import { Router } from "express";
import {
  listPaymentMethods,
  createPaymentMethod,
  setDefaultPaymentMethod,
  deletePaymentMethod,
} from "../controllers/payment.controller.js";

const router = Router();
router.get("/", listPaymentMethods);
router.post("/", createPaymentMethod);
router.put("/:id/default", setDefaultPaymentMethod);
router.delete("/:id", deletePaymentMethod);

export default router;
