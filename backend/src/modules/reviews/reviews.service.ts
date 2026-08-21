import { OrderStatus } from "@prisma/client";

import { prisma } from "../../database/prisma.js";
import { AppError } from "../../shared/errors/AppError.js";

import { CreateReviewInput } from "./reviews.validation.js";

export const createReview = async (userId: string, data: CreateReviewInput) => {
  const order = await prisma.order.findUnique({
    where: { id: data.orderId },
    select: { id: true, userId: true, status: true },
  });

  if (!order || order.userId !== userId) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  // Only a delivered order can be reviewed, matching the rule the review
  // request email already enforces. Accepting any non-cancelled order let
  // someone place an unpaid order, post a review, and cancel it — the review
  // survived, so it was a route to unverified feedback.
  if (order.status !== OrderStatus.DELIVERED) {
    throw new AppError(
      "You can review an order once it has been delivered",
      400,
      "ORDER_NOT_DELIVERED"
    );
  }

  const existing = await prisma.review.findUnique({
    where: { orderId: data.orderId },
  });

  if (existing) {
    throw new AppError(
      "You've already reviewed this order",
      409,
      "REVIEW_ALREADY_EXISTS"
    );
  }

  const review = await prisma.review.create({
    data: {
      orderId: data.orderId,
      userId,
      rating: data.rating,
      comment: data.comment,
    },
  });

  return { success: true, message: "Thanks for your feedback", data: { review } };
};

export const getReviewForOrder = async (userId: string, orderId: string) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { userId: true },
  });

  if (!order || order.userId !== userId) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  const review = await prisma.review.findUnique({ where: { orderId } });

  return { success: true, data: { review } };
};

/** Used by the CRM module to show a customer's review history. */
export const listReviewsForUser = async (userId: string) => {
  return prisma.review.findMany({
    where: { userId },
    include: { order: { select: { orderNumber: true } } },
    orderBy: { createdAt: "desc" },
  });
};

/** Site-wide feed for Admin's CRM monitoring page. */
export const listAllReviews = async (limit: number) => {
  return prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    include: {
      order: { select: { orderNumber: true } },
      user: { select: { firstName: true, lastName: true, email: true } },
    },
  });
};
