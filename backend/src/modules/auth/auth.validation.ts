import { z } from "zod";

import {
  emailSchema,
  passwordSchema,
  personNameSchema,
  phoneSchema,
} from "../../shared/validation/patterns.js";

export const registerSchema = z.object({
  firstName: personNameSchema,
  lastName: personNameSchema,
  email: emailSchema,
  phone: phoneSchema,

  password: passwordSchema,

  acceptedTerms: z.literal(true, {
    error: "You must accept the Terms & Conditions and Privacy Policy",
  }),
});

export const updateProfileSchema = z.object({
  firstName: personNameSchema.optional(),
  lastName: personNameSchema.optional(),
  phone: phoneSchema.optional(),
  acceptedTerms: z.literal(true).optional(),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(32, "Password cannot exceed 32 characters"),
});

export const verifyEmailSchema = z.object({
  email: emailSchema,
  code: z.string().regex(/^[0-9]{6}$/, "Code must be 6 digits"),
});

export const resendOtpSchema = z.object({
  email: emailSchema,
});

export const googleAuthSchema = z.object({
  idToken: z.string().min(1, "Missing Google ID token").max(4096),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Missing reset token").max(512),
  password: passwordSchema,
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
export type ResendOtpInput = z.infer<typeof resendOtpSchema>;
export type GoogleAuthInput = z.infer<typeof googleAuthSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
