import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { env } from "../config/env.js";
import { ApiError } from "../utils/apiError.js";

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof ZodError) {
    const firstIssue = error.errors[0];
    return res.status(400).json({
      message: firstIssue?.path.includes("email")
        ? "Enter a valid email address"
        : firstIssue?.path.includes("password")
          ? "Password must be at least 6 characters"
          : firstIssue?.message ?? "Please check the form fields",
      errors: error.flatten()
    });
  }

  if (error instanceof ApiError) {
    return res.status(error.statusCode).json({
      message: error.message,
      details: error.details
    });
  }

  console.error(error);

  return res.status(500).json({
    message: "Something went wrong",
    ...(env.NODE_ENV !== "production" && error instanceof Error ? { stack: error.stack } : {})
  });
}
