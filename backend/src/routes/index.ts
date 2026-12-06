import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { idempotencyGuard } from "../middlewares/idempotency.middleware.js";

import authRoutes from "./auth.routes.js";
import subscriptionsRoutes from "./subscriptions.routes.js";
import billingRoutes from "./billing.routes.js";
import paymentRoutes from "./payment.routes.js";
import notificationRoutes from "./notifications.routes.js";
import transactionRoutes from "./transactions.routes.js";
import userRoutes from "./users.routes.js";
import privacyRoutes from "./privacy.routes.js";
import financialConnectionRoutes from "./finance.routes.js";
import analyticsRoutes from "./analytics.routes.js";

const apiRouter = Router();

// Public routes (auth handles its own public vs protected routes)
apiRouter.use("/auth", authRoutes);

// Global Authentication Barrier — all routes mounted below require a valid token
apiRouter.use(authenticate);

// Protected modular routes
apiRouter.use("/subscriptions", idempotencyGuard, subscriptionsRoutes);
apiRouter.use("/billing", billingRoutes);
apiRouter.use("/payment-methods", paymentRoutes);
apiRouter.use("/notifications", notificationRoutes);
apiRouter.use("/transactions", transactionRoutes);
apiRouter.use("/users", userRoutes);
apiRouter.use("/security", userRoutes);
apiRouter.use("/privacy", privacyRoutes);
apiRouter.use("/financial-connections", financialConnectionRoutes);

// Consolidated analytics routes: /dashboard, /activity, /insights, /detection/recurring-candidates
apiRouter.use("/", analyticsRoutes);

// Export all individual route handlers and the aggregate router
export {
  apiRouter,
  authRoutes,
  subscriptionsRoutes,
  billingRoutes,
  paymentRoutes,
  paymentRoutes as paymentMethodRoutes,
  analyticsRoutes,
  analyticsRoutes as dashboardRoutes,
  analyticsRoutes as activityRoutes,
  analyticsRoutes as insightsRoutes,
  analyticsRoutes as detectionRoutes,
  notificationRoutes,
  transactionRoutes,
  userRoutes,
  userRoutes as securityRoutes,
  privacyRoutes,
  financialConnectionRoutes,
};

export default apiRouter;
