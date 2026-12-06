import { z } from "zod";

const envSchema = z.object({
  // Server
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.string().default("5000"),

  // PostgreSQL
  DATABASE_URL: z.string().url("DATABASE_URL must be a valid PostgreSQL connection URL"),
  DATABASE_URL_POOLED: z
    .string()
    .url("DATABASE_URL_POOLED must be a valid pooled PostgreSQL connection URL"),

  // Redis
  REDIS_HOST: z.string().min(1, "REDIS_HOST is required"),
  REDIS_PORT: z.string().default("6379"),

  // JWT
  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
  JWT_REFRESH_SECRET: z
    .string()
    .min(32, "JWT_REFRESH_SECRET must be at least 32 characters"),

  // MongoDB (Billing database)
  MONGODB_URI: z.string().url("MONGODB_URI must be a valid MongoDB connection URL"),

  // Razorpay
  RAZORPAY_KEY_ID: z
    .string()
    .min(1, "RAZORPAY_KEY_ID is required")
    .refine((v) => v.startsWith("rzp_"), {
      message: "RAZORPAY_KEY_ID must start with 'rzp_'",
    }),
  RAZORPAY_KEY_SECRET: z
    .string()
    .min(16, "RAZORPAY_KEY_SECRET must be at least 16 characters"),
  RAZORPAY_WEBHOOK_SECRET: z
    .string()
    .min(8, "RAZORPAY_WEBHOOK_SECRET must be at least 8 characters"),
  // Optional — when set, enables true recurring subscription mode.
  // Create a plan at: https://dashboard.razorpay.com/app/subscriptions/plans
  RAZORPAY_PLAN_ID: z.string().optional(),

  // App
  CLIENT_URL: z.string().url().default("http://localhost:3000"),
  DISABLE_WORKERS: z.string().optional(),
  LOG_LEVEL: z.string().default("info"),
  TRUST_PROXY: z.string().optional(),
  WEBHOOK_SIGNING_SECRET: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().optional(),
  SUPPORT_EMAIL: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

/** Parsed and validated environment variables. Available after `validateEnv()` is called. */
export let env: Env;

/**
 * Validates all environment variables against the schema.
 * Logs a clear error for every missing/invalid field and exits with code 1.
 * Call this at the very top of `app.ts` before any other initialisation.
 */
export function validateEnv(): void {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    const formatted = result.error.errors
      .map((e) => `  • ${e.path.join(".")}: ${e.message}`)
      .join("\n");
    console.error(
      `\n❌  Invalid / missing environment variables:\n${formatted}\n\n` +
      `Copy .env.example → .env and fill in all required values.\n`
    );
    process.exit(1);
  }

  env = result.data;
}

