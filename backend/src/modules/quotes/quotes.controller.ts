import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { can } from "../../shared/permissions.js";

import {
  createQuoteRequestSchema,
  updateQuoteStatusSchema,
} from "./quotes.validation.js";

import * as quotesService from "./quotes.service.js";

const isStaffRequest = (req: Request): boolean =>
  Boolean(req.user && can(req.user, "MANAGE_ORDERS"));

export const createQuote = asyncHandler(
  async (req: Request, res: Response) => {
    const data = createQuoteRequestSchema.parse(req.body);
    const quote = await quotesService.createQuoteRequest(req.user!.id, data);
    return res.status(201).json({ success: true, data: { quote } });
  }
);

export const listQuotes = asyncHandler(
  async (req: Request, res: Response) => {
    const isStaff = isStaffRequest(req);
    const quotes = await quotesService.listQuoteRequests(req.user!.id, isStaff);
    return res.status(200).json({ success: true, data: { quotes } });
  }
);

export const updateQuote = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const data = updateQuoteStatusSchema.parse(req.body);
    const quote = await quotesService.updateQuoteStatus(id, data);
    return res.status(200).json({ success: true, data: { quote } });
  }
);
