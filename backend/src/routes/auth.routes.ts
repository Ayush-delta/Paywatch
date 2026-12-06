import { Router } from "express";
import {
  registerHandler,
  loginHandler,
  logoutHandler,
  refreshTokenHandler,
  forgotPasswordHandler,
  resetPasswordHandler,
  meHandler,
} from "../controllers/auth.controller.js";
import { changePassword } from "../controllers/users.controller.js";
import { authRateLimiter } from "../middlewares/rate-limit.middleware.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/register", authRateLimiter, registerHandler);
router.post("/login", authRateLimiter, loginHandler);
router.post("/logout", authenticate, logoutHandler);
router.post("/refresh-token", refreshTokenHandler);
router.post("/forgot-password", authRateLimiter, forgotPasswordHandler);
router.post("/reset-password", authRateLimiter, resetPasswordHandler);
router.post("/change-password", authenticate, changePassword);
router.get("/me", authenticate, meHandler);

export default router;

