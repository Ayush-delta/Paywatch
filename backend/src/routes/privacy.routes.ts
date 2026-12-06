import { Router } from "express";
import {
  exportUserData,
  requestAccountDeletion,
} from "../controllers/privacy.controller.js";

const router = Router();

router.get("/export", exportUserData);
router.post("/delete-request", requestAccountDeletion);

export default router;
