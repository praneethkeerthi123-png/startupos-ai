import { Router } from "express";
import { getWorkspaceBrief, seedWorkspace } from "../controllers/workspaceController.js";

export const workspaceRoutes = Router();

workspaceRoutes.get("/brief", getWorkspaceBrief);
workspaceRoutes.post("/seed", seedWorkspace);
