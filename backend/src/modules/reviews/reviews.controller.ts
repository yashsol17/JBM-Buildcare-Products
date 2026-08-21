import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";

import { createReviewSchema, listReviewsQuerySchema } from "./reviews.validation.js";
import * as reviewsService from "./reviews.service.js";

export const createReviewHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const data = createReviewSchema.parse(req.body);
    const result = await reviewsService.createReview(req.user!.id, data);
    return res.status(201).json(result);
  }
);

export const getReviewForOrderHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await reviewsService.getReviewForOrder(
      req.user!.id,
      req.params.orderId as string
    );
    return res.status(200).json(result);
  }
);

export const listAllReviewsHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const query = listReviewsQuerySchema.parse(req.query);
    const reviews = await reviewsService.listAllReviews(query.limit);
    return res.status(200).json({ success: true, data: { reviews } });
  }
);
