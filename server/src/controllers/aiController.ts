import { z } from "zod";
import { createAIHistory, listAIHistory as listStoredAIHistory } from "../services/dataStore.js";
import {
  buildChatFallback,
  buildEmailFallback,
  buildMeetingFallback,
  buildTaskFallback,
  generateStructured
} from "../services/openaiService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const meetingSchema = z.object({
  notes: z.string().min(10)
});

const taskExtractSchema = z.object({
  text: z.string().min(10)
});

const emailSchema = z.object({
  purpose: z.string().min(3),
  tone: z.string().min(3),
  audience: z.string().optional().default("startup stakeholder")
});

const chatSchema = z.object({
  message: z.string().min(2),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string()
      })
    )
    .optional()
    .default([])
});

export const summarizeMeeting = asyncHandler(async (req, res) => {
  const { notes } = meetingSchema.parse(req.body);
  const result = await generateStructured({
    system:
      "You are StartupOS AI. Return JSON only with keys: summary string, decisions string[], actionItems array of {task, owner, priority, deadline}, blockers string[]. Be concise and operator-friendly.",
    user: `Summarize these startup meeting notes:\n\n${notes}`,
    fallback: () => buildMeetingFallback(notes)
  });

  const history = await createAIHistory({
    owner: req.user!._id,
    type: "meeting_summary",
    input: { notes },
    output: result.data,
    metadata: { model: result.model, demoMode: result.demoMode }
  });

  res.json({ result: result.data, historyId: history._id, demoMode: result.demoMode });
});

export const extractTasks = asyncHandler(async (req, res) => {
  const { text } = taskExtractSchema.parse(req.body);
  const result = await generateStructured({
    system:
      "You are StartupOS AI. Return JSON only with key tasks. tasks must be an array of {title, description, priority, deadline}. priority must be Low, Medium, High, or Urgent.",
    user: `Extract structured startup execution tasks from this text:\n\n${text}`,
    fallback: () => buildTaskFallback(text)
  });

  const history = await createAIHistory({
    owner: req.user!._id,
    type: "task_extract",
    input: { text },
    output: result.data,
    metadata: { model: result.model, demoMode: result.demoMode }
  });

  res.json({ result: result.data, historyId: history._id, demoMode: result.demoMode });
});

export const generateEmail = asyncHandler(async (req, res) => {
  const { purpose, tone, audience } = emailSchema.parse(req.body);
  const result = await generateStructured({
    system:
      "You are StartupOS AI. Return JSON only with keys subject string and body string. Write polished, specific business email copy for startup operators.",
    user: `Purpose: ${purpose}\nTone: ${tone}\nAudience: ${audience}`,
    fallback: () => buildEmailFallback(purpose, tone)
  });

  const history = await createAIHistory({
    owner: req.user!._id,
    type: "email",
    input: { purpose, tone, audience },
    output: result.data,
    metadata: { model: result.model, demoMode: result.demoMode }
  });

  res.json({ result: result.data, historyId: history._id, demoMode: result.demoMode });
});

export const chat = asyncHandler(async (req, res) => {
  const { message, history } = chatSchema.parse(req.body);
  const transcript = history.map((item) => `${item.role}: ${item.content}`).join("\n");
  const result = await generateStructured({
    system:
      "You are StartupOS AI, a sharp founder assistant for product, growth, fundraising, hiring, and operating cadence. Return JSON only with key reply string.",
    user: `${transcript}\nuser: ${message}`,
    fallback: () => buildChatFallback(message)
  });

  const saved = await createAIHistory({
    owner: req.user!._id,
    type: "chat",
    input: { message, history },
    output: result.data,
    metadata: { model: result.model, demoMode: result.demoMode }
  });

  res.json({ result: result.data, historyId: saved._id, demoMode: result.demoMode });
});

export const listAIHistory = asyncHandler(async (req, res) => {
  res.json({ history: await listStoredAIHistory(req.user!._id) });
});
