import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";

import {
  createAddressSchema,
  updateAddressSchema,
} from "./addresses.validation.js";

import * as addressesService from "./addresses.service.js";

export const listAddresses = asyncHandler(
  async (req: Request, res: Response) => {
    const addresses = await addressesService.listAddresses(req.user!.id);
    return res.status(200).json({ success: true, data: { addresses } });
  }
);

export const createAddress = asyncHandler(
  async (req: Request, res: Response) => {
    const data = createAddressSchema.parse(req.body);
    const address = await addressesService.createAddress(req.user!.id, data);
    return res.status(201).json({ success: true, data: { address } });
  }
);

export const updateAddress = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const data = updateAddressSchema.parse(req.body);
    const address = await addressesService.updateAddress(
      req.user!.id,
      id,
      data
    );
    return res.status(200).json({ success: true, data: { address } });
  }
);

export const deleteAddress = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const result = await addressesService.deleteAddress(req.user!.id, id);
    return res.status(200).json(result);
  }
);
