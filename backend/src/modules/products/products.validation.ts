import { z } from "zod";

export const unitTypeSchema = z.enum(["KG", "GRAM", "LITRE", "ML", "PIECE"]);
export const productStatusSchema = z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]);

const variantSchema = z.object({
  unit: unitTypeSchema,
  value: z.coerce.number().positive("Value must be positive"),
  sku: z.string().trim().min(1, "SKU is required").max(64),
  price: z.coerce.number().nonnegative("Price cannot be negative"),
  stock: z.coerce.number().int().nonnegative().default(0),
});

const datasheetUrlSchema = z.union([z.url("Enter a valid URL").max(500), z.literal("")]);

// HSN (goods) and SAC (services) codes are 4-8 digit numerics.
const hsnCodeSchema = z.union([
  z.string().trim().regex(/^\d{4,8}$/, "HSN/SAC must be 4 to 8 digits"),
  z.literal(""),
]);

export const createProductSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(200),
  description: z.string().trim().max(5000).optional(),
  datasheetUrl: datasheetUrlSchema.optional(),
  hsnCode: hsnCodeSchema.optional(),
  categoryId: z.string().uuid("Invalid category"),
  status: productStatusSchema.optional().default("DRAFT"),
  variants: z.array(variantSchema).min(1, "At least one variant is required"),
});

export const updateProductSchema = z.object({
  name: z.string().trim().min(2).max(200).optional(),
  description: z.string().trim().max(5000).optional(),
  datasheetUrl: datasheetUrlSchema.optional(),
  hsnCode: hsnCodeSchema.optional(),
  categoryId: z.string().uuid().optional(),
  status: productStatusSchema.optional(),
});

export const createVariantSchema = variantSchema;

export const updateVariantSchema = z.object({
  unit: unitTypeSchema.optional(),
  value: z.coerce.number().positive().optional(),
  sku: z.string().trim().min(1).max(64).optional(),
  price: z.coerce.number().nonnegative().optional(),
  stock: z.coerce.number().int().nonnegative().optional(),
  isActive: z.coerce.boolean().optional(),
  // null clears the override and falls back to the global default.
  lowStockThreshold: z.coerce.number().int().nonnegative().nullable().optional(),
  // Metadata about the stock movement this update produces — not persisted on
  // the variant itself, only attached to the resulting StockMovement entry.
  batchNumber: z.string().trim().max(50).optional(),
  manufacturingDate: z.coerce.date().optional(),
  expiryDate: z.coerce.date().optional(),
  managerName: z.string().trim().max(200).optional(),
});

/// Fields an Inventory-only manager may change. Anything outside this set is
/// product-catalog editing and needs MANAGE_PRODUCTS.
export const INVENTORY_ONLY_VARIANT_FIELDS = [
  "stock",
  "lowStockThreshold",
  "batchNumber",
  "manufacturingDate",
  "expiryDate",
  "managerName",
] as const;

export const stockHistoryQuerySchema = z.object({
  variantId: z.string().uuid().optional(),
  limit: z.coerce.number().int().positive().max(200).optional().default(50),
});

export const listProductsQuerySchema = z.object({
  category: z.string().trim().max(200).optional(),
  search: z.string().trim().max(200).optional(),
  status: productStatusSchema.optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type CreateVariantInput = z.infer<typeof createVariantSchema>;
export type UpdateVariantInput = z.infer<typeof updateVariantSchema>;
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;
