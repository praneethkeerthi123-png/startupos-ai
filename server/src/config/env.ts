import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(8080),
  MONGODB_URI: z.string().optional(),
  JWT_SECRET: z.string().optional(),
  JWT_EXPIRES_IN: z.string().default("7d"),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default("gpt-4o-mini"),
  CLIENT_URL: z.string().url().default("http://localhost:5173"),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  STRIPE_PRICE_ID: z.string().optional(),
  WORKSPACE_PLAN_NAME: z.string().default("StartupOS Launch"),
  BILLING_MODE: z.enum(["payment", "subscription"]).default("subscription"),
  BILLING_INTERVAL: z.enum(["day", "week", "month", "year"]).default("month"),
  WORKSPACE_PRICE_AMOUNT: z.coerce.number().int().positive().default(2900),
  WORKSPACE_PRICE_CURRENCY: z.string().default("usd")
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const message = parsed.error.errors.map((item) => `${item.path.join(".")}: ${item.message}`).join("\n");
  throw new Error(`Invalid environment configuration:\n${message}`);
}

if (parsed.data.NODE_ENV === "production") {
  if (!parsed.data.MONGODB_URI) {
    throw new Error("MONGODB_URI is required in production");
  }

  if (!parsed.data.JWT_SECRET || parsed.data.JWT_SECRET.length < 24) {
    throw new Error("JWT_SECRET must be at least 24 characters in production");
  }
}

export const env = {
  ...parsed.data,
  JWT_SECRET:
    parsed.data.JWT_SECRET ??
    "local-development-secret-change-before-production-123456"
};
