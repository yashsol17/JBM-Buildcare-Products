import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { AppError } from "../../shared/errors/AppError.js";

import {
  addPreferredProductSchema,
  createComplaintSchema,
  createNoteSchema,
  documentUploadMetaSchema,
  updateBusinessProfileSchema,
  updateComplaintSchema,
} from "./customers.validation.js";
import * as customersService from "./customers.service.js";

const actorFrom = (req: Request) => ({ id: req.user!.id, name: req.user!.name });

export const getCustomer360 = asyncHandler(async (req: Request, res: Response) => {
  const customer = await customersService.getCustomer360(req.params.id as string);
  return res.status(200).json({ success: true, data: { customer } });
});

export const updateBusinessProfile = asyncHandler(async (req: Request, res: Response) => {
  const data = updateBusinessProfileSchema.parse(req.body);
  const customer = await customersService.updateBusinessProfile(req.params.id as string, data);
  return res.status(200).json({ success: true, data: { customer } });
});

export const addPreferredProduct = asyncHandler(async (req: Request, res: Response) => {
  const data = addPreferredProductSchema.parse(req.body);
  const preferredProducts = await customersService.addPreferredProduct(
    req.params.id as string,
    data
  );
  return res.status(201).json({ success: true, data: { preferredProducts } });
});

export const removePreferredProduct = asyncHandler(async (req: Request, res: Response) => {
  const result = await customersService.removePreferredProduct(
    req.params.id as string,
    req.params.productId as string
  );
  return res.status(200).json(result);
});

export const addDocument = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new AppError("No file provided", 400, "NO_FILE");
  }
  const data = documentUploadMetaSchema.parse(req.body);
  const document = await customersService.addDocument(
    req.params.id as string,
    req.file,
    data.label,
    req.user!.id
  );
  return res.status(201).json({ success: true, data: { document } });
});

export const removeDocument = asyncHandler(async (req: Request, res: Response) => {
  const result = await customersService.removeDocument(
    req.params.id as string,
    req.params.documentId as string
  );
  return res.status(200).json(result);
});

export const addNote = asyncHandler(async (req: Request, res: Response) => {
  const data = createNoteSchema.parse(req.body);
  const note = await customersService.addNote(req.params.id as string, data, actorFrom(req));
  return res.status(201).json({ success: true, data: { note } });
});

export const removeNote = asyncHandler(async (req: Request, res: Response) => {
  const result = await customersService.removeNote(req.params.id as string, req.params.noteId as string, {
    id: req.user!.id,
    role: req.user!.role,
  });
  return res.status(200).json(result);
});

export const createComplaint = asyncHandler(async (req: Request, res: Response) => {
  const data = createComplaintSchema.parse(req.body);
  const complaint = await customersService.createComplaint(
    req.params.id as string,
    data,
    actorFrom(req)
  );
  return res.status(201).json({ success: true, data: { complaint } });
});

export const updateComplaint = asyncHandler(async (req: Request, res: Response) => {
  const data = updateComplaintSchema.parse(req.body);
  const complaint = await customersService.updateComplaint(req.params.complaintId as string, data);
  return res.status(200).json({ success: true, data: { complaint } });
});

export const addComplaintAttachment = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new AppError("No file provided", 400, "NO_FILE");
  }
  const attachment = await customersService.addComplaintAttachment(
    req.params.complaintId as string,
    req.file,
    req.user!.id
  );
  return res.status(201).json({ success: true, data: { attachment } });
});

export const removeComplaintAttachment = asyncHandler(async (req: Request, res: Response) => {
  const result = await customersService.removeComplaintAttachment(
    req.params.complaintId as string,
    req.params.attachmentId as string
  );
  return res.status(200).json(result);
});
