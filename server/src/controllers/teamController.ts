import { z } from "zod";
import {
  createTeamMember as createStoredTeamMember,
  deleteTeamMember as deleteStoredTeamMember,
  listTeamMembers as listStoredTeamMembers,
  updateTeamMember as updateStoredTeamMember
} from "../services/dataStore.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const memberSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  role: z.string().min(2),
  department: z.string().min(2).optional().default("Product"),
  avatarColor: z.string().optional().default("#1e90ff")
});

const updateMemberSchema = memberSchema.partial();

export const listTeamMembers = asyncHandler(async (req, res) => {
  res.json({ members: await listStoredTeamMembers(req.user!._id) });
});

export const createTeamMember = asyncHandler(async (req, res) => {
  const payload = memberSchema.parse(req.body);

  try {
    const member = await createStoredTeamMember({
      ...payload,
      owner: req.user!._id
    });

    if (!member) {
      throw new ApiError(409, "A team member with this email already exists");
    }

    res.status(201).json({ member });
  } catch (error) {
    if (error instanceof Error && error.message.includes("duplicate key")) {
      throw new ApiError(409, "A team member with this email already exists");
    }

    throw error;
  }
});

export const updateTeamMember = asyncHandler(async (req, res) => {
  const payload = updateMemberSchema.parse(req.body);
  const id = z.string().min(1).parse(req.params.id);
  const member = await updateStoredTeamMember(req.user!._id, id, payload);

  if (!member) {
    throw new ApiError(404, "Team member not found");
  }

  res.json({ member });
});

export const deleteTeamMember = asyncHandler(async (req, res) => {
  const id = z.string().min(1).parse(req.params.id);
  const member = await deleteStoredTeamMember(req.user!._id, id);

  if (!member) {
    throw new ApiError(404, "Team member not found");
  }

  res.status(204).send();
});
