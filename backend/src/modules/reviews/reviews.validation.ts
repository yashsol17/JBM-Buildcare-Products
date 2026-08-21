import { z } from "zod";

export const createReviewSchema = z.object({
  orderId: z.string().uuid("Invalid order id"),
  rating: z.coerce.number().int().min(1, "Rating must be 1-5").max(5, "Rating must be 1-5"),
  comment: z.string().trim().max(1000, "Keep it under 1000 characters").optional(),
});

export const listReviewsQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(200).optional().default(50),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type ListReviewsQuery = z.infer<typeof listReviewsQuerySchema>;
