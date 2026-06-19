import { z } from "zod";

export const registerSchema = z.object({
  email: z
    .string()
    .email("Invalid email address"),

  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username too long"),

  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100),
});

export const verifyEmailSchema = z.object({
  token: z
    .string()
    .min(1, "Verification token is required"),
});

export const loginSchema = z.object({
  email: z
    .string()
    .email("Invalid email address"),

  password: z
    .string()
    .min(6, "Password must be at least 6 characters"),
});

// export const refreshSchema = z.object({ refreshToken: z.string() });