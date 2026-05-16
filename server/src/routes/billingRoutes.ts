import { Router } from "express";
import {
  completeWorkspaceCheckout,
  getPublicBillingConfig,
  startWorkspaceCheckout
} from "../controllers/billingController.js";

export const billingRoutes = Router();

billingRoutes.get("/public-config", getPublicBillingConfig);
billingRoutes.post("/start-workspace-checkout", startWorkspaceCheckout);
billingRoutes.post("/complete-workspace-checkout", completeWorkspaceCheckout);
