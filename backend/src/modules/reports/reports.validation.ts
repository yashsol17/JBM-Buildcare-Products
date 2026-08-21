import { z } from "zod";

export const topProductsQuerySchema = z.object({
  period: z.enum(["month", "year"]).optional().default("month"),
  year: z.coerce.number().int().min(2000).max(2100).optional(),
  month: z.coerce.number().int().min(1).max(12).optional(),
  limit: z.coerce.number().int().positive().max(50).optional().default(10),
});

export const frequentBuyersQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(50).optional().default(10),
});

export type TopProductsQuery = z.infer<typeof topProductsQuerySchema>;
export type FrequentBuyersQuery = z.infer<typeof frequentBuyersQuerySchema>;
