import { z } from "zod";

import { freeTextSchema } from "../../shared/validation/patterns.js";

export const businessTypeSchema = z.enum([
  "CONTRACTOR",
  "BUILDER",
  "DEALER",
  "RETAILER",
  "INDIVIDUAL",
]);

export const updateBusinessProfileSchema = z.object({
  companyName: freeTextSchema(150).optional(),
  gstin: freeTextSchema(15).optional(),
  // null explicitly clears it back to "not set" rather than leaving the old value.
  businessType: businessTypeSchema.nullable().optional(),
  paymentTerms: freeTextSchema(100).optional(),
  assignedManagerId: z.string().uuid().nullable().optional(),
});

export const addPreferredProductSchema = z.object({
  productId: z.string().uuid(),
});

export const createNoteSchema = z.object({
  note: freeTextSchema(2000, 1),
});

export const createComplaintSchema = z.object({
  orderId: z.string().uuid().optional(),
  subject: freeTextSchema(200, 2),
  description: freeTextSchema(2000, 1),
});

export const complaintStatusSchema = z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]);

export const updateComplaintSchema = z.object({
  status: complaintStatusSchema,
  resolution: freeTextSchema(2000).optional(),
});

export const documentUploadMetaSchema = z.object({
  label: freeTextSchema(100, 1),
});

export type UpdateBusinessProfileInput = z.infer<typeof updateBusinessProfileSchema>;
export type AddPreferredProductInput = z.infer<typeof addPreferredProductSchema>;
export type CreateNoteInput = z.infer<typeof createNoteSchema>;
export type CreateComplaintInput = z.infer<typeof createComplaintSchema>;
export type UpdateComplaintInput = z.infer<typeof updateComplaintSchema>;
export type DocumentUploadMetaInput = z.infer<typeof documentUploadMetaSchema>;
