import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { AppError } from "../../shared/errors/AppError.js";
import { can } from "../../shared/permissions.js";
import { buildInvoicePdf } from "../../shared/pdf/invoice.js";

import {
  checkoutSchema,
  listOrdersQuerySchema,
  updateOrderItemBatchesSchema,
  updateOrderShippingSchema,
  updateOrderStatusSchema,
} from "./orders.validation.js";

import * as ordersService from "./orders.service.js";

const isStaffRequest = (req: Request): boolean =>
  Boolean(req.user && can(req.user, "MANAGE_ORDERS"));

export const checkout = asyncHandler(async (req: Request, res: Response) => {
  const data = checkoutSchema.parse(req.body);
  const order = await ordersService.checkout(req.user!.id, data);
  return res.status(201).json({ success: true, data: { order } });
});

export const listOrders = asyncHandler(
  async (req: Request, res: Response) => {
    const query = listOrdersQuerySchema.parse(req.query);
    const isStaff = isStaffRequest(req);
    const result = await ordersService.listOrders(
      req.user!.id,
      isStaff,
      query
    );
    return res.status(200).json({ success: true, ...result });
  }
);

export const getOrder = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const isStaff = isStaffRequest(req);
  const order = await ordersService.getOrderById(req.user!.id, isStaff, id);
  return res.status(200).json({ success: true, data: { order } });
});

export const cancelOrder = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const order = await ordersService.cancelOwnOrder(req.user!.id, id);
    return res.status(200).json({ success: true, data: { order } });
  }
);

export const updateOrderStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const data = updateOrderStatusSchema.parse(req.body);
    const order = await ordersService.updateOrderStatus(id, data, {
      id: req.user!.id,
      name: req.user!.name,
    });
    return res.status(200).json({ success: true, data: { order } });
  }
);

export const updateOrderShipping = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const data = updateOrderShippingSchema.parse(req.body);
    const order = await ordersService.updateOrderShipping(id, data);
    return res.status(200).json({ success: true, data: { order } });
  }
);

export const updateOrderItemBatches = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const data = updateOrderItemBatchesSchema.parse(req.body);
    const order = await ordersService.updateOrderItemBatches(id, data);
    return res.status(200).json({ success: true, data: { order } });
  }
);

export const buyAgain = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const result = await ordersService.buyAgain(req.user!.id, id);
  return res.status(200).json({ success: true, data: result });
});

export const downloadInvoice = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const isStaff = isStaffRequest(req);
    const order = await ordersService.getOrderById(req.user!.id, isStaff, id);

    // Customers can only download the invoice once the order has actually
    // been delivered — before that it isn't a finalized transaction record
    // (address/items/payment can still change). Staff are exempt: they
    // need to print/attach the invoice before the order ships, not after.
    if (!isStaff && order.status !== "DELIVERED") {
      throw new AppError(
        "Invoice will be available once your order is delivered.",
        400,
        "INVOICE_NOT_AVAILABLE"
      );
    }

    const doc = buildInvoicePdf(order);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="invoice-${order.orderNumber}.pdf"`
    );

    doc.pipe(res);
    doc.end();
  }
);
