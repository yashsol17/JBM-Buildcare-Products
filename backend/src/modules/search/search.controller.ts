import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";

import { globalSearchQuerySchema } from "./search.validation.js";
import * as searchService from "./search.service.js";

export const search = asyncHandler(async (req: Request, res: Response) => {
  const { q } = globalSearchQuerySchema.parse(req.query);
  const results = await searchService.globalSearch(q, req.user!);
  return res.status(200).json({ success: true, data: results });
});
