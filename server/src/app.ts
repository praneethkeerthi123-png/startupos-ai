import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import { handleBillingWebhook } from "./controllers/billingController.js";
import { requireAuth } from "./middleware/auth.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFound } from "./middleware/notFound.js";
import { aiRoutes } from "./routes/aiRoutes.js";
import { analyticsRoutes } from "./routes/analyticsRoutes.js";
import { authRoutes } from "./routes/authRoutes.js";
import { billingRoutes } from "./routes/billingRoutes.js";
import { taskRoutes } from "./routes/taskRoutes.js";
import { teamRoutes } from "./routes/teamRoutes.js";
import { workspaceRoutes } from "./routes/workspaceRoutes.js";

export const app = express();

app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
  })
);
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true
  })
);
app.post("/api/billing/webhook", express.raw({ type: "application/json" }), handleBillingWebhook);
app.use(express.json({ limit: "1mb" }));
app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false
  })
);

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "StartupOS AI API" });
});

app.use("/api/auth", authRoutes);
app.use("/api/billing", billingRoutes);
app.use("/api/tasks", requireAuth, taskRoutes);
app.use("/api/team-members", requireAuth, teamRoutes);
app.use("/api/ai", requireAuth, aiRoutes);
app.use("/api/analytics", requireAuth, analyticsRoutes);
app.use("/api/workspace", requireAuth, workspaceRoutes);

app.use(notFound);
app.use(errorHandler);
