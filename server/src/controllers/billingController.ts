import type { Request } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import {
  createWorkspaceCheckoutSession,
  getWorkspaceBillingConfig,
  retrieveStripeCheckoutSession,
  verifyStripeWebhook
} from "../services/billingService.js";
import {
  createPendingWorkspace,
  createUser,
  findPendingWorkspaceBySession,
  findUserByEmail,
  findUserById,
  updatePendingWorkspace,
  type PendingWorkspaceRecord,
  type PublicUser
} from "../services/dataStore.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { signToken } from "../utils/token.js";

const cleanString = z.preprocess((value) => (typeof value === "string" ? value.trim() : value), z.string());
const emailField = cleanString.pipe(z.string().email()).transform((value) => value.toLowerCase());

const checkoutSchema = z.object({
  name: cleanString.pipe(z.string().min(2)),
  email: emailField,
  password: z.string().min(6),
  companyName: cleanString.pipe(z.string().min(2)),
  role: cleanString.pipe(z.string().min(2)).optional()
});

const completeCheckoutSchema = z.object({
  sessionId: cleanString.pipe(z.string().min(4))
});

function authResponse(user: PublicUser) {
  return {
    token: signToken({
      id: String(user._id),
      email: user.email
    }),
    user
  };
}

function isPaidStatus(status: PendingWorkspaceRecord["status"]) {
  return status === "paid" || status === "completed";
}

async function markStripeSessionPaidIfNeeded(pendingWorkspace: PendingWorkspaceRecord) {
  if (pendingWorkspace.provider !== "stripe" || pendingWorkspace.status !== "pending") {
    return pendingWorkspace;
  }

  const stripeSession = await retrieveStripeCheckoutSession(pendingWorkspace.sessionId);
  const paid = stripeSession.paymentStatus === "paid" || stripeSession.status === "complete";

  if (!paid) {
    throw new ApiError(402, "Payment is not complete yet");
  }

  return (
    (await updatePendingWorkspace(pendingWorkspace.sessionId, {
      status: "paid"
    })) ?? pendingWorkspace
  );
}

async function completePendingWorkspace(sessionId: string) {
  let pendingWorkspace = await findPendingWorkspaceBySession(sessionId);

  if (!pendingWorkspace) {
    throw new ApiError(404, "Checkout session was not found");
  }

  if (pendingWorkspace.status === "expired") {
    throw new ApiError(410, "Checkout session expired. Please start again.");
  }

  if (pendingWorkspace.status === "completed" && pendingWorkspace.createdUserId) {
    const existingCreatedUser = await findUserById(pendingWorkspace.createdUserId);
    if (existingCreatedUser) {
      return existingCreatedUser;
    }
  }

  pendingWorkspace = await markStripeSessionPaidIfNeeded(pendingWorkspace);

  if (!isPaidStatus(pendingWorkspace.status)) {
    throw new ApiError(402, "Payment is required before creating a workspace");
  }

  const existingUser = await findUserByEmail(pendingWorkspace.user.email);

  if (existingUser) {
    throw new ApiError(409, "An account with that email already exists. Please login instead.");
  }

  const user = await createUser({
    name: pendingWorkspace.user.name,
    email: pendingWorkspace.user.email,
    passwordHash: pendingWorkspace.user.passwordHash,
    companyName: pendingWorkspace.user.companyName,
    role: pendingWorkspace.user.role
  });

  await updatePendingWorkspace(sessionId, {
    status: "completed",
    createdUserId: user._id
  });

  return user;
}

export const startWorkspaceCheckout = asyncHandler(async (req, res) => {
  const payload = checkoutSchema.parse(req.body);
  const existingUser = await findUserByEmail(payload.email);

  if (existingUser) {
    throw new ApiError(409, "An account with that email already exists. Please login instead.");
  }

  const passwordHash = await bcrypt.hash(payload.password, 12);
  const checkoutSession = await createWorkspaceCheckoutSession({
    customerEmail: payload.email,
    companyName: payload.companyName
  });
  const pendingWorkspace = await createPendingWorkspace({
    provider: checkoutSession.provider,
    sessionId: checkoutSession.sessionId,
    checkoutUrl: checkoutSession.checkoutUrl,
    status: checkoutSession.provider === "local" ? "paid" : "pending",
    amount: checkoutSession.amount,
    currency: checkoutSession.currency,
    user: {
      name: payload.name,
      email: payload.email,
      passwordHash,
      companyName: payload.companyName,
      role: payload.role ?? "Founder"
    }
  });

  res.status(201).json({
    checkoutUrl: pendingWorkspace.checkoutUrl,
    sessionId: pendingWorkspace.sessionId,
    provider: pendingWorkspace.provider,
    amount: pendingWorkspace.amount,
    currency: pendingWorkspace.currency,
    billingMode: checkoutSession.billingMode,
    billingInterval: checkoutSession.billingInterval,
    planName: checkoutSession.planName
  });
});

export const getPublicBillingConfig = asyncHandler(async (_req, res) => {
  res.json(getWorkspaceBillingConfig());
});

export const completeWorkspaceCheckout = asyncHandler(async (req, res) => {
  const payload = completeCheckoutSchema.parse(req.body);
  const user = await completePendingWorkspace(payload.sessionId);

  res.status(201).json(authResponse(user));
});

export const handleBillingWebhook = asyncHandler(async (req: Request, res) => {
  const event = verifyStripeWebhook(req.body as Buffer, req.header("stripe-signature") ?? undefined);
  const sessionId = event.data?.object?.id;

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    if (sessionId) {
      await updatePendingWorkspace(sessionId, { status: "paid" });
    }
  }

  if (event.type === "checkout.session.expired" && sessionId) {
    await updatePendingWorkspace(sessionId, { status: "expired" });
  }

  res.json({ received: true });
});
