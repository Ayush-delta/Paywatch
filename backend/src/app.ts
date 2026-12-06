import dotenv from "dotenv";
dotenv.config(); // Must load .env before anything reads process.env

import { validateEnv } from "./config/env.js";
validateEnv(); // Exit fast if any required env var is missing

import express from "express";
import cors from "cors";
import helmet from "helmet";
import pino from "pino";
import apiRouter from "./routes/index.js";
import { handlePaymentWebhook, handleRazorpayWebhook } from "./controllers/webhooks.controller.js";
import { connectMongo, disconnectMongo } from "./config/mongodb.js";
import { apiRateLimiter } from "./middlewares/rate-limit.middleware.js";
import { wafInspection } from "./middlewares/waf.middleware.js";
import { errorHandler, notFound } from "./middlewares/error.middleware.js";
import { initRenewalWorker, initNotificationWorker, scanAndEnqueueRenewals, scheduleRenewalReminders } from "./jobs/renewal.job.js";
import { initDunningWorker } from "./jobs/dunning.job.js";

const logger = pino({ level: process.env.LOG_LEVEL || "info" });
const app = express();
app.set("trust proxy", process.env.TRUST_PROXY === "true" ? 1 : false);
const allowed = (process.env.CLIENT_URL || "http://localhost:3000,http://127.0.0.1:3000").split(",").map(s => s.trim());
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowed.includes(origin)) return cb(null, true);
    // Allow localhost, 127.0.0.1 on any port
    if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return cb(null, true);
    // Allow private LAN IPv4 addresses (192.168.x.x, 10.x.x.x, 172.16-31.x.x) on any port
    if (/^http:\/\/(192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3})(:\d+)?$/.test(origin)) {
      return cb(null, true);
    }
    return cb(new Error("CORS origin denied"));
  },
  credentials: true
}));
app.post("/api/v1/webhooks/razorpay", express.raw({ type: "application/json", limit: "2mb" }), handleRazorpayWebhook);
app.post("/api/v1/webhooks/payments", express.raw({ type: "application/json", limit: "1mb" }), handlePaymentWebhook);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(wafInspection);
app.use("/api", apiRateLimiter);
app.use("/api/v1", apiRouter);
app.get("/health", (_req, res) => res.json({ status: "healthy", timestamp: new Date().toISOString() }));
app.use(notFound);
app.use(errorHandler);

// Initialize MongoDB Billing Database connection
connectMongo().catch((e) => logger.warn({ err: e.message }, "MongoDB initialization"));

const PORT = Number(process.env.PORT || 5000);
if (process.env.DISABLE_WORKERS !== "true") {
  initRenewalWorker();
  initNotificationWorker();
  initDunningWorker();
  setInterval(() => scanAndEnqueueRenewals().catch(e => logger.error(e, "renewal scan failed")), 5 * 60 * 1000);
  setInterval(() => scheduleRenewalReminders().catch(e => logger.error(e, "reminder scheduling failed")), 60 * 60 * 1000);
}
const server = app.listen(PORT, () => logger.info({ port: PORT }, "Paywatch API listening"));
const shutdown = async () => {
  logger.info("Shutting down");
  await disconnectMongo();
  server.close();
  process.exit(0);
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

export default app;
