import { Router } from "express";
import {
  createTeamMember,
  deleteTeamMember,
  listTeamMembers,
  updateTeamMember
} from "../controllers/teamController.js";

export const teamRoutes = Router();

teamRoutes.get("/", listTeamMembers);
teamRoutes.post("/", createTeamMember);
teamRoutes.patch("/:id", updateTeamMember);
teamRoutes.delete("/:id", deleteTeamMember);
