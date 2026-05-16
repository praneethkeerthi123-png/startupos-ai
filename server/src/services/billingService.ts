import crypto from "node:crypto";
import { env } from "../config/env.js";
import { ApiError } from "../utils/apiError.js";

interface WorkspaceCheckoutInput {
  customerEmail: string;
  companyName: string;
}

export interface WorkspaceCheckoutSession {
  provider: "local" | "stripe";
  sessionId: string;
  checkoutUrl: string;
  amount: number;
  currency: string;
  billingMode: "payment" | "subscription";
  billingInterval: "day" | "week" | "month" | "year";
  planName: string;
}

export interface StripeCheckoutStatus {
  id: string;
  status?: string;
  paymentStatus?: string;
}

interface StripeEvent {
  id?: string;
  type?: string;
  data?: {
    object?: {
      id?: string;
      status?: string;
      payment_status?: string;
    };
  };
}

const stripeApiUrl = "https://api.stripe.com/v1";
const webhookToleranceSeconds = 5 * 60;

export function getWorkspaceBillingConfig() {
  return {
    amount: env.WORKSPACE_PRICE_AMOUNT,
    currency: env.WORKSPACE_PRICE_CURRENCY.toLowerCase(),
    billingMode: env.BILLING_MODE,
    billingInterval: env.BILLING_INTERVAL,
    planName: env.WORKSPACE_PLAN_NAME
  };
}

function stripeHeaders() {
  if (!env.STRIPE_SECRET_KEY) {
    throw new ApiError(500, "Stripe checkout is not configured yet");
  }

  return {
    Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
    "Content-Type": "application/x-www-form-urlencoded"
  };
}

export async function createWorkspaceCheckoutSession(
  input: WorkspaceCheckoutInput
): Promise<WorkspaceCheckoutSession> {
  const price = getWorkspaceBillingConfig();

  if (!env.STRIPE_SECRET_KEY) {
    if (env.NODE_ENV === "production") {
      throw new ApiError(500, "Stripe must be configured before accepting paid workspace signups");
    }

    const sessionId = `local_${crypto.randomUUID()}`;
    return {
      provider: "local",
      sessionId,
      checkoutUrl: `${env.CLIENT_URL}/billing/success?session_id=${encodeURIComponent(sessionId)}`,
      ...price
    };
  }

  const params = new URLSearchParams();
  params.set("mode", price.billingMode);
  params.set("customer_email", input.customerEmail);
  params.set("client_reference_id", input.customerEmail);
  params.set("success_url", `${env.CLIENT_URL}/billing/success?session_id={CHECKOUT_SESSION_ID}`);
  params.set("cancel_url", `${env.CLIENT_URL}/signup?checkout=cancelled`);
  params.set("line_items[0][quantity]", "1");
  params.set("allow_promotion_codes", "true");

  if (env.STRIPE_PRICE_ID) {
    params.set("line_items[0][price]", env.STRIPE_PRICE_ID);
  } else {
    params.set("line_items[0][price_data][currency]", price.currency);
    params.set("line_items[0][price_data][unit_amount]", String(price.amount));
    params.set("line_items[0][price_data][product_data][name]", price.planName);
    params.set(
      "line_items[0][price_data][product_data][description]",
      `StartupOS AI workspace for ${input.companyName}`
    );

    if (price.billingMode === "subscription") {
      params.set("line_items[0][price_data][recurring][interval]", price.billingInterval);
    }
  }

  params.set("metadata[email]", input.customerEmail);
  params.set("metadata[companyName]", input.companyName);
  params.set("metadata[billingMode]", price.billingMode);

  const response = await fetch(`${stripeApiUrl}/checkout/sessions`, {
    method: "POST",
    headers: stripeHeaders(),
    body: params
  });
  const payload = (await response.json().catch(() => ({}))) as {
    id?: string;
    url?: string;
    error?: { message?: string };
  };

  if (!response.ok) {
    throw new ApiError(502, payload.error?.message ?? "Could not create payment checkout");
  }

  if (!payload.id || !payload.url) {
    throw new ApiError(502, "Payment provider returned an incomplete checkout session");
  }

  return {
    provider: "stripe",
    sessionId: payload.id,
    checkoutUrl: payload.url,
    ...price
  };
}

export async function retrieveStripeCheckoutSession(sessionId: string): Promise<StripeCheckoutStatus> {
  const response = await fetch(`${stripeApiUrl}/checkout/sessions/${encodeURIComponent(sessionId)}`, {
    headers: stripeHeaders()
  });
  const payload = (await response.json().catch(() => ({}))) as {
    id?: string;
    status?: string;
    payment_status?: string;
    error?: { message?: string };
  };

  if (!response.ok) {
    throw new ApiError(502, payload.error?.message ?? "Could not verify payment status");
  }

  if (!payload.id) {
    throw new ApiError(502, "Payment provider returned an invalid checkout session");
  }

  return {
    id: payload.id,
    status: payload.status,
    paymentStatus: payload.payment_status
  };
}

function timingSafeHexEqual(left: string, right: string) {
  try {
    const leftBuffer = Buffer.from(left, "hex");
    const rightBuffer = Buffer.from(right, "hex");

    return leftBuffer.length === rightBuffer.length && crypto.timingSafeEqual(leftBuffer, rightBuffer);
  } catch {
    return false;
  }
}

export function verifyStripeWebhook(rawBody: Buffer, signatureHeader?: string): StripeEvent {
  if (!env.STRIPE_WEBHOOK_SECRET) {
    throw new ApiError(500, "Stripe webhook secret is not configured");
  }

  if (!signatureHeader) {
    throw new ApiError(400, "Missing Stripe signature");
  }

  const parts = signatureHeader.split(",").reduce<Record<string, string[]>>((accumulator, part) => {
    const [key, value] = part.split("=");
    if (key && value) {
      accumulator[key] = [...(accumulator[key] ?? []), value];
    }
    return accumulator;
  }, {});

  const timestamp = parts.t?.[0];
  const signatures = parts.v1 ?? [];

  if (!timestamp || signatures.length === 0) {
    throw new ApiError(400, "Invalid Stripe signature format");
  }

  const timestampNumber = Number(timestamp);
  if (!Number.isFinite(timestampNumber)) {
    throw new ApiError(400, "Invalid Stripe signature timestamp");
  }

  const age = Math.abs(Date.now() / 1000 - timestampNumber);
  if (age > webhookToleranceSeconds) {
    throw new ApiError(400, "Expired Stripe webhook signature");
  }

  const signedPayload = `${timestamp}.${rawBody.toString("utf8")}`;
  const expectedSignature = crypto
    .createHmac("sha256", env.STRIPE_WEBHOOK_SECRET)
    .update(signedPayload, "utf8")
    .digest("hex");
  const matches = signatures.some((signature) => timingSafeHexEqual(signature, expectedSignature));

  if (!matches) {
    throw new ApiError(400, "Invalid Stripe webhook signature");
  }

  try {
    return JSON.parse(rawBody.toString("utf8")) as StripeEvent;
  } catch {
    throw new ApiError(400, "Invalid Stripe webhook body");
  }
}
