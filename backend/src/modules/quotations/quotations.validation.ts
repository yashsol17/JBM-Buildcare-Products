import { z } from "zod";

import { emailSchema, freeTextSchema, optionalPhoneSchema, personNameSchema } from "../../shared/validation/patterns.js";

export const quotationStatusSchema = z.enum([
  "DRAFT",
  "SENT",
  "VIEWED",
  "ACCEPTED",
  "REJECTED",
  "EXPIRED",
]);

export const quotationItemSchema = z.object({
  productName: freeTextSchema(200, 1),
  variantLabel: freeTextSchema(100).optional(),
  sku: freeTextSchema(64).optional(),
  quantity: z.coerce.number().int().positive(),
  /** GST-inclusive unit rate. */
  rate: z.coerce.number().nonnegative(),
  /** Product-wise discount, whole percent 0-100. */
  discountPercent: z.coerce.number().int().min(0).max(100).optional().default(0),
});

/**
 * Shared by create and update — a quotation is only ever edited while it's
 * still a DRAFT (see the service), so both take the full document shape
 * rather than a sparse patch.
 */
const quotationBodySchema = z.object({
  // Exactly one of these ties the quotation to a real account for later
  // traceability / conversion — neither is required, since a quotation can
  // be written for a brand-new prospect that isn't in the CRM at all yet.
  customerId: z.string().uuid().optional(),
  leadId: z.string().uuid().optional(),

  customerName: personNameSchema,
  companyName: freeTextSchema(150).optional(),
  contactPhone: optionalPhoneSchema,
  contactEmail: z.union([emailSchema, z.literal("")]).optional(),
  gstin: freeTextSchema(15).optional(),

  // Shipping details are only required at the point a quotation is actually
  // converted into an order (checked there, not here) — a quotation is often
  // drafted before delivery logistics are settled.
  shippingLine1: freeTextSchema(200).optional(),
  shippingLine2: freeTextSchema(200).optional(),
  shippingCity: freeTextSchema(100).optional(),
  shippingState: freeTextSchema(100).optional(),
  shippingPostalCode: freeTextSchema(20).optional(),
  shippingCountry: freeTextSchema(100).optional(),

  validUntil: z.coerce.date().optional(),
  creditPeriod: freeTextSchema(100).optional(),
  notes: freeTextSchema(2000).optional(),
  transportCharge: z.coerce.number().nonnegative().optional().default(0),

  items: z.array(quotationItemSchema).min(1, "Add at least one item"),
});

export const createQuotationSchema = quotationBodySchema;
export const updateQuotationSchema = quotationBodySchema;

export const listQuotationsQuerySchema = z.object({
  status: quotationStatusSchema.optional(),
  search: z.string().trim().max(200).optional(),
  customerId: z.string().uuid().optional(),
  leadId: z.string().uuid().optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});

export const setQuotationStatusSchema = z.object({
  status: quotationStatusSchema,
  /** Only meaningful, and only stored, when status is REJECTED. */
  rejectionReason: freeTextSchema(500).optional(),
});

export const respondToQuotationSchema = z.object({
  action: z.enum(["accept", "reject"]),
  rejectionReason: freeTextSchema(500).optional(),
});

export type QuotationItemInput = z.infer<typeof quotationItemSchema>;
export type CreateQuotationInput = z.infer<typeof createQuotationSchema>;
export type UpdateQuotationInput = z.infer<typeof updateQuotationSchema>;
export type ListQuotationsQuery = z.infer<typeof listQuotationsQuerySchema>;
export type SetQuotationStatusInput = z.infer<typeof setQuotationStatusSchema>;
export type RespondToQuotationInput = z.infer<typeof respondToQuotationSchema>;
