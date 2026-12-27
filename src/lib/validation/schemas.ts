import { z } from "zod";

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
    email: z.string().trim().email("Enter a valid email address").max(255),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128)
      .regex(/[A-Z]/, "Password must include an uppercase letter")
      .regex(/[a-z]/, "Password must include a lowercase letter")
      .regex(/[0-9]/, "Password must include a number"),
    confirmPassword: z.string(),
    acceptTerms: z.literal(true, {
      errorMap: () => ({ message: "You must accept the terms of service" }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(16, "Invalid reset token"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const verifyEmailSchema = z.object({
  token: z.string().min(16, "Invalid verification token"),
});

export const createTargetSchema = z.object({
  name: z.string().trim().min(2).max(120),
  baseUrl: z.string().trim().url("Enter a valid http:// or https:// URL"),
  description: z.string().trim().max(500).optional(),
  verificationMethod: z.enum(["DNS_TXT", "HTTP_WELL_KNOWN", "MANUAL_APPROVAL"]).optional(),
});

export const updateTargetSchema = createTargetSchema.partial();

export const createScanSchema = z.object({
  targetId: z.string().uuid("Invalid target ID"),
  scanProfile: z.enum(["QUICK", "STANDARD", "DEEP", "COMPLIANCE"]).default("STANDARD"),
  allowedModules: z.array(z.string()).min(1, "Select at least one assessment module"),
  rateLimitRps: z.number().int().min(1).max(10).default(2),
  maxDurationSec: z.number().int().min(10).max(300).default(60),
  authorizationAck: z.literal(true, {
    errorMap: () => ({
      message: "You must confirm authorization to assess this API target.",
    }),
  }),
});

export const updateFindingStatusSchema = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "FALSE_POSITIVE", "ACCEPTED_RISK"]),
});

export const createReportSchema = z.object({
  scanId: z.string().uuid("Invalid scan ID"),
  format: z.enum(["PDF", "JSON", "CSV"]),
});

export const aiExplainSchema = z.object({
  findingId: z.string().uuid("Invalid finding ID"),
});

export const aiScanSummarySchema = z.object({
  scanId: z.string().uuid("Invalid scan ID"),
});
