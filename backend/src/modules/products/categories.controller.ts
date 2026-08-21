import { Role } from "@prisma/client";
import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";

import {
  createCategorySchema,
  updateCategorySchema,
} from "./categories.validation.js";

import * as categoriesService from "./categories.service.js";

export const listCategories = asyncHandler(
  async (req: Request, res: Response) => {
    const isPublic = !req.user || req.user.role !== Role.ADMIN;
    const categories = await categoriesService.listCategories(isPublic);

    return res.status(200).json({ success: true, data: { categories } });
  }
);

export const createCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const data = createCategorySchema.parse(req.body);
    const category = await categoriesService.createCategory(data);

    return res.status(201).json({ success: true, data: { category } });
  }
);

export const updateCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const data = updateCategorySchema.parse(req.body);
    const category = await categoriesService.updateCategory(id, data);

    return res.status(200).json({ success: true, data: { category } });
  }
);

export const deleteCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const result = await categoriesService.deleteCategory(id);
    return res.status(200).json(result);
  }
);
