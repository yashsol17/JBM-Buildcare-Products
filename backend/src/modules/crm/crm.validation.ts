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

export type CustomerSegment = z.infer<typeof customerSegmentSchema>;
export type ListCustomersQuery = z.infer<typeof listCustomersQuerySchema>;
export type ActivityLogQuery = z.infer<typeof activityLogQuerySchema>;
export type CrossSellQuery = z.infer<typeof crossSellQuerySchema>;
export type SetVipOverrideInput = z.infer<typeof setVipOverrideSchema>;
