import { z } from "zod";

import {
  emailSchema,
  freeTextSchema,
  optionalPhoneSchema,
  personNameSchema,
} from "../../shared/validation/patterns.js";

export const leadSourceSchema = z.enum([
  "WHATSAPP",
  "PHONE_CALL",
  "WALK_IN",
  "REFERRAL",
  "CONTACT_FORM",
  "WEBSITE",
  "OTHER",
]);

export const leadStatusSchema = z.enum([
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "CONVERTED",
  "LOST",
]);

export const createLeadSchema = z.object({
  name: personNameSchema,
  phone: optionalPhoneSchema,
  email: z.union([emailSchema, z.literal("")]).optional(),
  companyName: freeTextSchema(150).optional(),
  source: leadSourceSchema.optional().default("OTHER"),
  notes: freeTextSchema(2000).optional(),
  assignedToId: z.string().uuid().optional(),
});

export const updateLeadSchema = z.object({
  name: personNameSchema.optional(),
  phone: optionalPhoneSchema,
  email: z.union([emailSchema, z.literal("")]).optional(),
  companyName: freeTextSchema(150).optional(),
  source: leadSourceSchema.optional(),
  notes: freeTextSchema(2000).optional(),
  status: leadStatusSchema.optional(),
  lostReason: freeTextSchema(500).optional(),
  assignedToId: z.string().uuid().nullable().optional(),
});

export const convertLeadSchema = z.object({
  userId: z.string().uuid("Pick a customer to link this lead to"),
});

export const listLeadsQuerySchema = z.object({
  status: leadStatusSchema.optional(),
  search: z.string().trim().max(200).optional(),
  assignedToId: z.string().uuid().optional(),
  mine: z.coerce.boolean().optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type UpdateLeadInput = z.infer<typeof updateLeadSchema>;
export type ConvertLeadInput = z.infer<typeof convertLeadSchema>;
export type ListLeadsQuery = z.infer<typeof listLeadsQuerySchema>;
