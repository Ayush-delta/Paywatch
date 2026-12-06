import rateLimit from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import { redis } from "../config/redis.js";

const isDev = process.env.NODE_ENV === "development";

export const apiRateLimiter = rateLimit({
  store: new RedisStore({
    // @ts-expect-error RedisStore compatibility
    sendCommand: (...args: string[]) => redis.call(...args),
  }),
  windowMs: 15 * 60 * 1000,
  max: isDev ? 5000 : 100, // Generous rate limit in development for easy testing
  standardHeaders: true,
  legacyHeaders: false,
  validate: { singleCount: false },
  message: {
    success: false,
    error: "Too many requests from this IP, please try again after 15 minutes.",
  },
});

export const authRateLimiter = rateLimit({
  store: new RedisStore({
    // @ts-expect-error RedisStore compatibility
    sendCommand: (...args: string[]) => redis.call(...args),
  }),
  windowMs: 15 * 60 * 1000,
  max: isDev ? 1000 : 10, // Generous rate limit in development (1000 attempts)
  standardHeaders: true,
  legacyHeaders: false,
  validate: { singleCount: false },
  message: {
    success: false,
    error: "Too many authentication attempts, please try again later.",
  },
});
