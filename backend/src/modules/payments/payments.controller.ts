import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { AppError } from "../../shared/errors/AppError.js";

import {
  createRazorpayOrderSchema,
  verifyPaymentSchema,
} from "./payments.validation.js";

import * as paymentsService from "./payments.service.js";

export const createRazorpayOrder = asyncHandler(
  async (req: Request, res: Response) => {
    const data = createRazorpayOrderSchema.parse({
      orderId: req.params.orderId,
    });
    const result = await paymentsService.createRazorpayOrder(
      req.user!.id,
      data
    );
    return res.status(201).json({ success: true, data: result });
  }
);

export const verifyPayment = asyncHandler(
  async (req: Request, res: Response) => {
    const data = verifyPaymentSchema.parse(req.body);
    const result = await paymentsService.verifyPayment(req.user!.id, data);
    return res.status(200).json(result);
  }
);

export const refundPayment = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.paymentId as string;
    const payment = await paymentsService.markRefunded(id);
    return res.status(200).json({ success: true, data: { payment } });
  }
);

export const webhook = asyncHandler(async (req: Request, res: Response) => {
  const signature = req.header("x-razorpay-signature");

  if (!req.rawBody || !signature) {
    throw new AppError("Missing webhook signature", 400, "MISSING_SIGNATURE");
  }

  await paymentsService.handleWebhook(req.rawBody, signature);

  return res.status(200).json({ success: true });
});
