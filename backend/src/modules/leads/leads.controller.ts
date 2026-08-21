import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { AppError } from "../../shared/errors/AppError.js";

import {
  convertLeadSchema,
  createLeadSchema,
  listLeadsQuerySchema,
  updateLeadSchema,
} from "./leads.validation.js";
import * as leadsService from "./leads.service.js";

export const createLead = asyncHandler(async (req: Request, res: Response) => {
  const data = createLeadSchema.parse(req.body);
  const result = await leadsService.createLead(data, {
    id: req.user!.id,
    name: req.user!.name,
  });
  return res.status(201).json({ success: true, data: result });
});

export const listLeads = asyncHandler(async (req: Request, res: Response) => {
  const query = listLeadsQuerySchema.parse(req.query);
  const result = await leadsService.listLeads(query, req.user!.id);
  return res.status(200).json({ success: true, data: result });
});

export const getLead = asyncHandler(async (req: Request, res: Response) => {
  const lead = await leadsService.getLead(req.params.id as string);
  return res.status(200).json({ success: true, data: { lead } });
});

export const updateLead = asyncHandler(async (req: Request, res: Response) => {
  const data = updateLeadSchema.parse(req.body);
  const lead = await leadsService.updateLead(req.params.id as string, data);
  return res.status(200).json({ success: true, data: { lead } });
});

export const convertLead = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = convertLeadSchema.parse(req.body);
  const lead = await leadsService.convertLead(req.params.id as string, userId);
  return res.status(200).json({ success: true, data: { lead } });
});

export const importLeads = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new AppError("No CSV file provided", 400, "NO_FILE");
  }

  const result = await leadsService.importLeadsCsv(req.file.buffer, {
    id: req.user!.id,
    name: req.user!.name,
  });
  return res.status(200).json({ success: true, data: result });
});
