import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";

import {
  createStaffUserSchema,
  updateStaffUserSchema,
} from "./users.validation.js";

import * as usersService from "./users.service.js";

export const listStaff = asyncHandler(async (req: Request, res: Response) => {
  const users = await usersService.listStaffUsers();
  return res.status(200).json({ success: true, data: { users } });
});

export const createStaff = asyncHandler(
  async (req: Request, res: Response) => {
    const data = createStaffUserSchema.parse(req.body);
    const user = await usersService.createStaffUser(data);
    return res.status(201).json({ success: true, data: { user } });
  }
);

export const updateStaff = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const data = updateStaffUserSchema.parse(req.body);
    const user = await usersService.updateStaffUser(id, data, req.user!.id);
    return res.status(200).json({ success: true, data: { user } });
  }
);
