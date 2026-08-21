import { z } from "zod";

import {
  NAME_ERROR,
  NAME_PATTERN,
  PASSWORD_LETTER_ERROR,
  PASSWORD_NUMBER_ERROR,
  PHONE_ERROR,
  PHONE_PATTERN,
} from "@/lib/validation";

export const registerSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(2, "First name must be at least 2 characters")
      .max(100)
      .regex(NAME_PATTERN, NAME_ERROR),
    lastName: z
      .string()
      .trim()
      .min(2, "Last name must be at least 2 characters")
      .max(100)
      .regex(NAME_PATTERN, NAME_ERROR),
    email: z.email("Enter a valid email address").trim().toLowerCase().max(254),
    phone: z.string().trim().regex(PHONE_PATTERN, PHONE_ERROR),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(32, "Password cannot exceed 32 characters")
      .regex(/[a-zA-Z]/, PASSWORD_LETTER_ERROR)
      .regex(/[0-9]/, PASSWORD_NUMBER_ERROR),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
