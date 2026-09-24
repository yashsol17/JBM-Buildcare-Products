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

export const complaintCategorySchema = z.enum([
  "PRODUCT_QUALITY",
  "DAMAGED_DELIVERY",
  "MISSING_ITEMS",
  "INCORRECT_PRODUCT",
  "PAYMENT_ISSUE",
  "TECHNICAL_QUERY",
  "OTHER",
]);

export const complaintPrioritySchema = z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]);

export const complaintStatusSchema = z.enum([
  "OPEN",
  "ASSIGNED",
  "IN_PROGRESS",
  "WAITING_FOR_CUSTOMER",
  "RESOLVED",
  "CLOSED",
]);

export const createComplaintSchema = z.object({
  orderId: z.string().uuid().optional(),
  productId: z.string().uuid().optional(),
  subject: freeTextSchema(200, 2),
  description: freeTextSchema(2000, 1),
  category: complaintCategorySchema.optional().default("OTHER"),
  priority: complaintPrioritySchema.optional().default("MEDIUM"),
});

/// A single flexible PATCH — a ticket's status, priority, category,
/// linked product and assignee all get edited from the same panel, so one
/// endpoint that takes whichever fields changed is simpler than five
/// single-purpose ones. Everything is optional; only what's sent changes.
export const updateComplaintSchema = z.object({
  status: complaintStatusSchema.optional(),
  category: complaintCategorySchema.optional(),
  priority: complaintPrioritySchema.optional(),
  productId: z.string().uuid().nullable().optional(),
  assignedToId: z.string().uuid().nullable().optional(),
  resolution: freeTextSchema(2000).nullable().optional(),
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
