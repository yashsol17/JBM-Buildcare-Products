import { z } from "zod";

import { PASSWORD_LETTER_ERROR, PASSWORD_NUMBER_ERROR } from "@/lib/validation";

export const resetPasswordSchema = z
  .object({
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

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
