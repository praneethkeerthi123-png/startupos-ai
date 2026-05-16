import OpenAI from "openai";
import { env } from "../config/env.js";
import { ApiError } from "../utils/apiError.js";

const openai = env.OPENAI_API_KEY ? new OpenAI({ apiKey: env.OPENAI_API_KEY }) : null;

interface GenerateStructuredOptions<T> {
  system: string;
  user: string;
  fallback: () => T;
}

export interface AIResult<T> {
  data: T;
  model: string;
  demoMode: boolean;
}

function parseJson(content: string) {
  try {
    return JSON.parse(content);
  } catch {
    const start = content.indexOf("{");
    const end = content.lastIndexOf("}");

    if (start >= 0 && end > start) {
      return JSON.parse(content.slice(start, end + 1));
    }

    throw new ApiError(502, "AI response was not valid JSON");
  }
}

export async function generateStructured<T>({
  system,
  user,
  fallback
}: GenerateStructuredOptions<T>): Promise<AIResult<T>> {
  if (!openai) {
    return {
      data: fallback(),
      model: "demo-mode",
      demoMode: true
    };
  }

  try {
    const completion = await openai.chat.completions.create({
      model: env.OPENAI_MODEL,
      temperature: 0.35,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user }
      ]
    });

    const content = completion.choices[0]?.message.content;

    if (!content) {
      throw new ApiError(502, "AI returned an empty response");
    }

    return {
      data: parseJson(content) as T,
      model: env.OPENAI_MODEL,
      demoMode: false
    };
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(502, "AI provider request failed");
  }
}

export function buildMeetingFallback(notes: string) {
  const lines = notes
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 8);

  return {
    summary:
      lines.length > 0
        ? `The team discussed ${lines.slice(0, 3).join("; ")}. The main focus was alignment, execution risks, and next actions.`
        : "The meeting notes need more detail, but the team should clarify goals, decisions, owners, and follow-up actions.",
    decisions: [
      "Prioritize the highest-impact work for the next sprint",
      "Keep blockers visible until an owner resolves them"
    ],
    actionItems: [
      {
        task: "Convert meeting follow-ups into owned tasks",
        owner: "Startup team",
        priority: "High",
        deadline: "This week"
      }
    ],
    blockers: ["No live OpenAI key configured, so this is a local demo summary"]
  };
}

export function buildTaskFallback(text: string) {
  const candidates = text
    .split(/[.\n]/)
    .map((line) => line.trim())
    .filter((line) => line.length > 8)
    .slice(0, 6);

  return {
    tasks: (candidates.length ? candidates : ["Review startup priorities and assign owners"]).map((item, index) => ({
      title: item.length > 88 ? `${item.slice(0, 85)}...` : item,
      description: item,
      priority: index === 0 ? "High" : "Medium",
      deadline: index === 0 ? "This week" : "Next sprint"
    }))
  };
}

export function buildEmailFallback(purpose: string, tone: string) {
  return {
    subject: `Following up on ${purpose || "our startup priorities"}`,
    body: `Hi there,\n\nI wanted to share a quick update on ${purpose || "our current priorities"}. We are aligning the next steps, clarifying owners, and making sure the work moves forward with focus.\n\nThe tone I have used here is ${tone || "professional"} so the message stays clear and action-oriented.\n\nBest,\nStartupOS AI`
  };
}

export function buildChatFallback(message: string) {
  return {
    reply: `Here is a practical founder-style take: clarify the customer problem, pick the one metric that proves progress, and turn the next step into a small experiment. For "${message}", I would define the riskiest assumption first, then design a fast test around it.`
  };
}
