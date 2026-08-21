import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";

import { addCartItemSchema, updateCartItemSchema } from "./cart.validation.js";
import * as cartService from "./cart.service.js";

export const getCart = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.getCart(req.user!.id);
  return res.status(200).json({ success: true, data: { cart } });
});

export const addItem = asyncHandler(async (req: Request, res: Response) => {
  const data = addCartItemSchema.parse(req.body);
  const cart = await cartService.addItem(req.user!.id, data);
  return res.status(201).json({ success: true, data: { cart } });
});

export const updateItem = asyncHandler(
  async (req: Request, res: Response) => {
    const itemId = req.params.itemId as string;
    const data = updateCartItemSchema.parse(req.body);
    const cart = await cartService.updateItem(req.user!.id, itemId, data);
    return res.status(200).json({ success: true, data: { cart } });
  }
);

export const removeItem = asyncHandler(
  async (req: Request, res: Response) => {
    const itemId = req.params.itemId as string;
    const cart = await cartService.removeItem(req.user!.id, itemId);
    return res.status(200).json({ success: true, data: { cart } });
  }
);
