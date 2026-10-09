import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { listCrmActivity } from "../../shared/crm/crmActivity.js";

import {
  activityLogQuerySchema,
  createCustomerDiscountSchema,
  crossSellQuerySchema,
  listCustomersQuerySchema,
  setVipOverrideSchema,
} from "./crm.validation.js";
import * as crmService from "./crm.service.js";

export const listCustomers = asyncHandler(async (req: Request, res: Response) => {
  const query = listCustomersQuerySchema.parse(req.query);
  const result = await crmService.listCustomers(query);
  return res.status(200).json({ success: true, data: result });
});

export const getCustomerProfile = asyncHandler(
  async (req: Request, res: Response) => {
    const profile = await crmService.getCustomerProfile(req.params.id as string);
    return res.status(200).json({ success: true, data: { profile } });
  }
);

export const setVipOverride = asyncHandler(
  async (req: Request, res: Response) => {
    const data = setVipOverrideSchema.parse(req.body);
    const profile = await crmService.setVipOverride(
      req.params.id as string,
      data.vipOverride
    );
    return res.status(200).json({ success: true, data: { profile } });
  }
);

export const addCustomerDiscount = asyncHandler(
  async (req: Request, res: Response) => {
    const data = createCustomerDiscountSchema.parse(req.body);
    const discounts = await crmService.addCustomerDiscount(
      req.params.id as string,
      data,
      req.user!.id
    );
    return res.status(200).json({ success: true, data: { discounts } });
  }
);

export const removeCustomerDiscount = asyncHandler(
  async (req: Request, res: Response) => {
    const discounts = await crmService.removeCustomerDiscount(
      req.params.id as string,
      req.params.discountId as string
    );
    return res.status(200).json({ success: true, data: { discounts } });
  }
);

export const listAbandonedCarts = asyncHandler(
  async (req: Request, res: Response) => {
    const carts = await crmService.listAbandonedCarts();
    return res.status(200).json({ success: true, data: { carts } });
  }
);

export const sendCartReminder = asyncHandler(
  async (req: Request, res: Response) => {
    await crmService.sendCartReminder(req.params.id as string, {
      id: req.user!.id,
      name: req.user!.name,
    });
    return res
      .status(200)
      .json({ success: true, message: "Reminder email sent" });
  }
);

export const listPendingReviewRequests = asyncHandler(
  async (req: Request, res: Response) => {
    const orders = await crmService.listPendingReviewRequests();
    return res.status(200).json({ success: true, data: { orders } });
  }
);

export const sendReviewRequest = asyncHandler(
  async (req: Request, res: Response) => {
    await crmService.sendReviewRequest(req.params.id as string, {
      id: req.user!.id,
      name: req.user!.name,
    });
    return res
      .status(200)
      .json({ success: true, message: "Review request sent" });
  }
);

export const getCrossSellProducts = asyncHandler(
  async (req: Request, res: Response) => {
    const query = crossSellQuerySchema.parse(req.query);
    const products = await crmService.getCrossSellProducts(
      req.params.productId as string,
      query.limit
    );
    return res.status(200).json({ success: true, data: { products } });
  }
);

export const getOverview = asyncHandler(async (req: Request, res: Response) => {
  const overview = await crmService.getOverview();
  return res.status(200).json({ success: true, data: overview });
});

export const getActivityLog = asyncHandler(
  async (req: Request, res: Response) => {
    const query = activityLogQuerySchema.parse(req.query);
    const activity = await listCrmActivity(query);
    return res.status(200).json({ success: true, data: { activity } });
  }
);
