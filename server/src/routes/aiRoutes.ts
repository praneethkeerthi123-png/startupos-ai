import { Router } from "express";
import {
  chat,
  extractTasks,
  generateEmail,
  listAIHistory,
  summarizeMeeting
} from "../controllers/aiController.js";

export const aiRoutes = Router();

aiRoutes.get("/history", listAIHistory);
aiRoutes.post("/meeting-summary", summarizeMeeting);
aiRoutes.post("/task-extract", extractTasks);
aiRoutes.post("/email-generator", generateEmail);
aiRoutes.post("/chat", chat);
