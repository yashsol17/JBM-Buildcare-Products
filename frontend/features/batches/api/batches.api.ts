import { api } from "@/lib/api";
import { ProductBatch } from "../types/batch.types";

export interface CreateBatchInput {
  batchNumber: string;
  manufacturingDate: string;
  expiryDate: string;
}

export const createBatch = (data: CreateBatchInput) =>
  api.post<{ success: boolean; data: { batch: ProductBatch } }>(
    "/batches",
    data
  );

export const getBatch = (id: string) =>
  api.get<{ success: boolean; data: { batch: ProductBatch } }>(
    `/batches/${id}`
  );
