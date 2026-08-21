import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { createBatchSchema } from "./batches.validation.js";
import * as batchesService from "./batches.service.js";

export const createBatch = asyncHandler(
  async (req: Request, res: Response) => {
    const data = createBatchSchema.parse(req.body);
    const batch = await batchesService.createBatch(data, {
      id: req.user!.id,
      name: req.user!.name,
    });
    return res.status(201).json({ success: true, data: { batch } });
  }
);

// Public — anyone scanning a printed batch QR needs to see its details
// without an account. Only the fields printed on the label are returned —
// who created the record (createdById/createdByName) is internal.
export const getBatch = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const batch = await batchesService.getBatchById(id);
  return res.status(200).json({
    success: true,
    data: {
      batch: {
        id: batch.id,
        batchNumber: batch.batchNumber,
        manufacturingDate: batch.manufacturingDate,
        expiryDate: batch.expiryDate,
      },
    },
  });
});
