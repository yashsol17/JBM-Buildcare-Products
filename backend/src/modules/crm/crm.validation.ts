import { z } from "zod";

export const customerSegmentSchema = z.enum([
  "VIP",
  "AT_RISK",
  "NEW",
  "REGULAR",
  "NO_ORDERS",
]);

export const listCustomersQuerySchema = z.object({
  search: z.string().trim().max(200).optional(),
  segment: customerSegmentSchema.optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});

export const activityLogQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(200).optional().default(50),
});

export const crossSellQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(12).optional().default(4),
});

/// null restores automatic segmentation.
export const setVipOverrideSchema = z.object({
  vipOverride: z.boolean().nullable(),
});

// Same mutually-exclusive discount convention as a variant's own storewide
// discountPercent/discountAmount (see products.validation.ts).
export const createCustomerDiscountSchema = z
  .object({
    variantId: z.string().uuid(),
    discountPercent: z.coerce.number().int().min(1).max(100).nullable().optional(),
    discountAmount: z.coerce.number().positive().nullable().optional(),
  })
  .refine((v) => Boolean(v.discountPercent) || Boolean(v.discountAmount), {
    message: "Set either a percent or an amount discount",
    path: ["discountPercent"],
  })
  .refine((v) => !(v.discountPercent && v.discountAmount), {
    message: "Set either a percent or an amount discount, not both",
    path: ["discountAmount"],
  });

export type CustomerSegment = z.infer<typeof customerSegmentSchema>;
export type ListCustomersQuery = z.infer<typeof listCustomersQuerySchema>;
export type ActivityLogQuery = z.infer<typeof activityLogQuerySchema>;
export type CrossSellQuery = z.infer<typeof crossSellQuerySchema>;
export type SetVipOverrideInput = z.infer<typeof setVipOverrideSchema>;
export type CreateCustomerDiscountInput = z.infer<typeof createCustomerDiscountSchema>;
