import { z } from "zod";

import { unitTypeSchema } from "../products/products.validation.js";

export const createRawMaterialSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(200),
  unit: unitTypeSchema,
  sku: z.union([z.string().trim().max(64), z.literal("")]).optional(),
  stock: z.coerce.number().int().nonnegative().default(0),
  lowStockThreshold: z.coerce.number().int().nonnegative().nullable().optional(),
  supplier: z.union([z.string().trim().max(200), z.literal("")]).optional(),
  notes: z.union([z.string().trim().max(2000), z.literal("")]).optional(),
});

export const updateRawMaterialSchema = z.object({
  name: z.string().trim().min(2).max(200).optional(),
  unit: unitTypeSchema.optional(),
  sku: z.union([z.string().trim().max(64), z.literal("")]).optional(),
  stock: z.coerce.number().int().nonnegative().optional(),
  // null clears the override and falls back to the global default.
  lowStockThreshold: z.coerce.number().int().nonnegative().nullable().optional(),
  supplier: z.union([z.string().trim().max(200), z.literal("")]).optional(),
  notes: z.union([z.string().trim().max(2000), z.literal("")]).optional(),
  // Metadata about the stock movement this update produces — not persisted
  // on the material itself, only attached to the resulting movement entry.
  note: z.string().trim().max(500).optional(),
});

export const listRawMaterialsQuerySchema = z.object({
  search: z.string().trim().max(200).optional(),
});

export const rawMaterialHistoryQuerySchema = z.object({
  rawMaterialId: z.string().uuid().optional(),
  limit: z.coerce.number().int().positive().max(200).optional().default(50),
});

export type CreateRawMaterialInput = z.infer<typeof createRawMaterialSchema>;
export type UpdateRawMaterialInput = z.infer<typeof updateRawMaterialSchema>;
export type ListRawMaterialsQuery = z.infer<typeof listRawMaterialsQuerySchema>;
