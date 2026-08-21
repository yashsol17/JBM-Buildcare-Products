import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";

import {
  frequentBuyersQuerySchema,
  topProductsQuerySchema,
} from "./reports.validation.js";

import * as reportsService from "./reports.service.js";

export const getSummary = asyncHandler(
  async (req: Request, res: Response) => {
    const summary = await reportsService.getSummary();
    return res.status(200).json({ success: true, data: summary });
  }
);

export const getTopProducts = asyncHandler(
  async (req: Request, res: Response) => {
    const query = topProductsQuerySchema.parse(req.query);
    const result = await reportsService.getTopProducts(query);
    return res.status(200).json({ success: true, data: result });
  }
);

export const getFrequentBuyers = asyncHandler(
  async (req: Request, res: Response) => {
    const query = frequentBuyersQuerySchema.parse(req.query);
    const buyers = await reportsService.getFrequentBuyers(query);
    return res.status(200).json({ success: true, data: { buyers } });
  }
);
