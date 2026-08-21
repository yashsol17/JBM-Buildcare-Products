import { prisma } from "../../database/prisma.js";
import { AppError } from "../../shared/errors/AppError.js";
import { CreateBatchInput } from "./batches.validation.js";

export const createBatch = async (
  data: CreateBatchInput,
  actor: { id: string; name: string }
) => {
  return prisma.productBatch.create({
    data: {
      batchNumber: data.batchNumber,
      manufacturingDate: data.manufacturingDate,
      expiryDate: data.expiryDate,
      createdById: actor.id,
      createdByName: actor.name,
    },
  });
};

export const getBatchById = async (id: string) => {
  const batch = await prisma.productBatch.findUnique({ where: { id } });

  if (!batch) {
    throw new AppError("Batch not found", 404, "BATCH_NOT_FOUND");
  }

  return batch;
};
