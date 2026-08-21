import { z } from "zod";

import {
  emailSchema,
  freeTextSchema,
  personNameSchema,
  phoneSchema,
} from "../../shared/validation/patterns.js";

export const createQuoteRequestSchema = z.object({
  contactName: personNameSchema,
  contactPhone: phoneSchema,
  contactEmail: emailSchema,
  companyName: freeTextSchema(150).optional(),
  notes: freeTextSchema(1000).optional(),
});

export const updateQuoteStatusSchema = z.object({
  status: z.enum(["PENDING", "CONTACTED", "CLOSED"]),
});

export type CreateQuoteRequestInput = z.infer<typeof createQuoteRequestSchema>;
export type UpdateQuoteStatusInput = z.infer<typeof updateQuoteStatusSchema>;
