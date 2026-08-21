import { api } from "@/lib/api";
import { AdminReviewEntry, Review } from "../types/review.types";

export interface SubmitReviewInput {
  orderId: string;
  rating: number;
  comment?: string;
}

export const submitReview = (data: SubmitReviewInput) =>
  api.post<{ success: boolean; message: string; data: { review: Review } }>(
    "/reviews",
    data
  );

export const getReviewForOrder = (orderId: string) =>
  api.get<{ success: boolean; data: { review: Review | null } }>(
    `/reviews/order/${orderId}`
  );

export const listAllReviews = (limit = 50) =>
  api.get<{ success: boolean; data: { reviews: AdminReviewEntry[] } }>(
    `/reviews?limit=${limit}`
  );
