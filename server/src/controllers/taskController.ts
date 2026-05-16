import { z } from "zod";
import { taskPriorities, taskStatuses } from "../constants.js";
import {
  createTask as createStoredTask,
  deleteTask as deleteStoredTask,
  listTasks as listStoredTasks,
  updateTask as updateStoredTask
} from "../services/dataStore.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const objectId = z
  .string()
  .min(1)
  .optional()
  .or(z.literal("").transform(() => undefined));

const taskSchema = z.object({
  title: z.string().min(2),
  description: z.string().optional().default(""),
  status: z.enum(taskStatuses).optional().default("Todo"),
  priority: z.enum(taskPriorities).optional().default("Medium"),
  dueDate: z.string().optional().nullable(),
  assignedTo: objectId,
  source: z.enum(["manual", "ai"]).optional().default("manual")
});

const updateTaskSchema = taskSchema.partial();

function normalizeTaskDates<T extends { dueDate?: string | null }>(payload: T) {
  return {
    ...payload,
    dueDate: payload.dueDate ? new Date(payload.dueDate) : undefined
  };
}

export const listTasks = asyncHandler(async (req, res) => {
  res.json({ tasks: await listStoredTasks(req.user!._id) });
});

export const createTask = asyncHandler(async (req, res) => {
  const payload = normalizeTaskDates(taskSchema.parse(req.body));
  const task = await createStoredTask({
    ...payload,
    owner: req.user!._id
  });

  res.status(201).json({ task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const payload = normalizeTaskDates(updateTaskSchema.parse(req.body));
  const id = z.string().min(1).parse(req.params.id);
  const task = await updateStoredTask(req.user!._id, id, payload);

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  res.json({ task });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const id = z.string().min(1).parse(req.params.id);
  const task = await deleteStoredTask(req.user!._id, id);

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  res.status(204).send();
});
