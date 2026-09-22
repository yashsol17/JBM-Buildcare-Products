import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { buildQuotationPdf } from "../../shared/pdf/quotation.js";

import {
  createQuotationSchema,
  listQuotationsQuerySchema,
  respondToQuotationSchema,
  setQuotationStatusSchema,
  updateQuotationSchema,
} from "./quotations.validation.js";
import * as quotationsService from "./quotations.service.js";

const actorFrom = (req: Request) => ({ id: req.user!.id, name: req.user!.name });

/* ===========================================================
   STAFF
=========================================================== */

export const createQuotation = asyncHandler(async (req: Request, res: Response) => {
  const data = createQuotationSchema.parse(req.body);
  const quotation = await quotationsService.createQuotation(data, actorFrom(req));
  return res.status(201).json({ success: true, data: { quotation } });
});

export const listQuotations = asyncHandler(async (req: Request, res: Response) => {
  const query = listQuotationsQuerySchema.parse(req.query);
  const result = await quotationsService.listQuotations(query);
  return res.status(200).json({ success: true, data: result });
});

export const getQuotation = asyncHandler(async (req: Request, res: Response) => {
  const quotation = await quotationsService.getQuotationById(req.params.id as string);
  return res.status(200).json({ success: true, data: { quotation } });
});

export const updateQuotation = asyncHandler(async (req: Request, res: Response) => {
  const data = updateQuotationSchema.parse(req.body);
  const quotation = await quotationsService.updateQuotation(req.params.id as string, data);
  return res.status(200).json({ success: true, data: { quotation } });
});

export const deleteQuotation = asyncHandler(async (req: Request, res: Response) => {
  const result = await quotationsService.deleteQuotation(req.params.id as string);
  return res.status(200).json(result);
});

export const sendQuotation = asyncHandler(async (req: Request, res: Response) => {
  const result = await quotationsService.sendQuotation(req.params.id as string, actorFrom(req));
  return res.status(200).json({
    success: true,
    message: result.emailed
      ? "Quotation sent by email"
      : "Quotation marked as sent (no email on file — share the link instead)",
    data: { quotation: result.quotation, viewUrl: result.viewUrl },
  });
});

export const setQuotationStatus = asyncHandler(async (req: Request, res: Response) => {
  const data = setQuotationStatusSchema.parse(req.body);
  const quotation = await quotationsService.setQuotationStatus(req.params.id as string, data);
  return res.status(200).json({ success: true, data: { quotation } });
});

export const convertQuotationToOrder = asyncHandler(async (req: Request, res: Response) => {
  const result = await quotationsService.convertQuotationToOrder(req.params.id as string);
  return res.status(200).json({
    success: true,
    message: `Order ${result.order.orderNumber} created`,
    data: result,
  });
});

export const downloadQuotationPdf = asyncHandler(async (req: Request, res: Response) => {
  const quotation = await quotationsService.getQuotationById(req.params.id as string);
  const doc = buildQuotationPdf(quotation);

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${quotation.quotationNumber}.pdf"`
  );

  doc.pipe(res);
  doc.end();
});

/* ===========================================================
   PUBLIC — accessed via the quotation's own view link, no login
=========================================================== */

export const getQuotationByToken = asyncHandler(async (req: Request, res: Response) => {
  const quotation = await quotationsService.getQuotationByToken(req.params.token as string);
  return res.status(200).json({ success: true, data: { quotation } });
});

export const downloadQuotationPdfByToken = asyncHandler(
  async (req: Request, res: Response) => {
    const quotation = await quotationsService.getQuotationByToken(req.params.token as string);
    const doc = buildQuotationPdf(quotation);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${quotation.quotationNumber}.pdf"`
    );

    doc.pipe(res);
    doc.end();
  }
);

export const respondToQuotation = asyncHandler(async (req: Request, res: Response) => {
  const data = respondToQuotationSchema.parse(req.body);
  const quotation = await quotationsService.respondToQuotation(
    req.params.token as string,
    data
  );
  return res.status(200).json({ success: true, data: { quotation } });
});
