import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { AppError } from "../../shared/errors/AppError.js";

import {
  createRawMaterialSchema,
  updateRawMaterialSchema,
  listRawMaterialsQuerySchema,
  rawMaterialHistoryQuerySchema,
} from "./raw-materials.validation.js";

import * as rawMaterialsService from "./raw-materials.service.js";

const actorFrom = (req: Request) => ({
  id: req.user!.id,
  name: req.user!.name,
});

export const listRawMaterials = asyncHandler(
  async (req: Request, res: Response) => {
    const query = listRawMaterialsQuerySchema.parse(req.query);
    const materials = await rawMaterialsService.listRawMaterials(query);

    return res.status(200).json({ success: true, data: { materials } });
  }
);

export const createRawMaterial = asyncHandler(
  async (req: Request, res: Response) => {
    const data = createRawMaterialSchema.parse(req.body);
    const material = await rawMaterialsService.createRawMaterial(
      data,
      actorFrom(req)
    );

    return res.status(201).json({ success: true, data: { material } });
  }
);

export const updateRawMaterial = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const data = updateRawMaterialSchema.parse(req.body);
    const material = await rawMaterialsService.updateRawMaterial(
      id,
      data,
      actorFrom(req)
    );

    return res.status(200).json({ success: true, data: { material } });
  }
);

export const deleteRawMaterial = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const result = await rawMaterialsService.deleteRawMaterial(id);

    return res.status(200).json(result);
  }
);

export const exportRawMaterials = asyncHandler(
  async (req: Request, res: Response) => {
    const csv = await rawMaterialsService.exportRawMaterialsCsv();

    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="raw-materials-${new Date().toISOString().slice(0, 10)}.csv"`
    );

    return res.status(200).send(csv);
  }
);

export const importRawMaterials = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.file) {
      throw new AppError("No CSV file provided", 400, "NO_FILE");
    }

    const result = await rawMaterialsService.importRawMaterialsCsv(
      req.file.buffer,
      actorFrom(req)
    );

    return res.status(200).json({ success: true, data: result });
  }
);

export const listRawMaterialHistory = asyncHandler(
  async (req: Request, res: Response) => {
    const query = rawMaterialHistoryQuerySchema.parse(req.query);
    const movements = await rawMaterialsService.listRawMaterialHistory(query);

    return res.status(200).json({ success: true, data: { movements } });
  }
);
