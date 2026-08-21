export interface Review {
  id: string;
  orderId: string;
  userId: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface AdminReviewEntry extends Review {
  order: { orderNumber: string };
  user: { firstName: string; lastName: string; email: string };
}
