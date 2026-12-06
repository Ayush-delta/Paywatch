import "dotenv/config";
import { Redis } from "ioredis";

const REDIS_HOST = process.env.REDIS_HOST || "127.0.0.1";
const REDIS_PORT = Number(process.env.REDIS_PORT || 6379);

let lastLoggedError = 0;

export const redis = new Redis({
  host: REDIS_HOST,
  port: REDIS_PORT,
  maxRetriesPerRequest: null,
  enableReadyCheck: true,
  retryStrategy(times) {
    // Retry connection every 3 seconds
    return Math.min(times * 200, 3000);
  },
});

redis.on("connect", () => console.log("[Redis] connected successfully"));

redis.on("error", (err) => {
  const now = Date.now();
  // Throttle error logs to once every 5 seconds to keep console clean
  if (now - lastLoggedError > 5000) {
    console.error("[Redis] connection issue:", err.message);
    lastLoggedError = now;
  }
});
