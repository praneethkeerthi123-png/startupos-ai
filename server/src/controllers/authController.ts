import bcrypt from "bcryptjs";
import { z } from "zod";
import { createUser, findUserByEmail, type PublicUser } from "../services/dataStore.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { signToken } from "../utils/token.js";

const cleanString = z.preprocess((value) => (typeof value === "string" ? value.trim() : value), z.string());
const emailField = cleanString.pipe(z.string().email()).transform((value) => value.toLowerCase());

const signupSchema = z.object({
  name: cleanString.pipe(z.string().min(2)),
  email: emailField,
  password: z.string().min(6),
  companyName: cleanString.pipe(z.string().min(2)),
  role: cleanString.pipe(z.string().min(2)).optional()
});

const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1)
});

function authResponse(user: PublicUser) {
  const token = signToken({
    id: String(user._id),
    email: user.email
  });

  return {
    token,
    user
  };
}

export const signup = asyncHandler(async (req, res) => {
  const payload = signupSchema.parse(req.body);

  const existingUser = await findUserByEmail(payload.email);

  if (existingUser) {
    throw new ApiError(409, "An account with that email already exists");
  }

  const passwordHash = await bcrypt.hash(payload.password, 12);
  const user = await createUser({
    name: payload.name,
    email: payload.email,
    passwordHash,
    companyName: payload.companyName,
    role: payload.role ?? "Founder"
  });

  res.status(201).json(authResponse(user));
});

export const login = asyncHandler(async (req, res) => {
  const payload = loginSchema.parse(req.body);
  const user = await findUserByEmail(payload.email);

  if (!user || !(await bcrypt.compare(payload.password, user.passwordHash))) {
    throw new ApiError(401, "Invalid email or password");
  }

  const { passwordHash: _passwordHash, ...safeUser } = user;
  res.json(authResponse(safeUser));
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

export const demoLogin = asyncHandler(async (_req, res) => {
  const email = "demo@startupos.ai";
  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    const { passwordHash: _passwordHash, ...safeUser } = existingUser;
    res.json(authResponse(safeUser));
    return;
  }

  const passwordHash = await bcrypt.hash("demo-workspace-password", 12);
  const user = await createUser({
    name: "Demo Founder",
    email,
    passwordHash,
    companyName: "Northstar Demo",
    role: "Founder"
  });

  res.status(201).json(authResponse(user));
});
