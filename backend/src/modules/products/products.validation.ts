import { z } from "zod";

export const unitTypeSchema = z.enum(["KG", "GRAM", "LITRE", "ML", "PIECE", "CUBIC_METRE", "BAG"]);
export const productStatusSchema = z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]);

const variantSchema = z.object({
  unit: unitTypeSchema,
  value: z.coerce.number().positive("Value must be positive"),
  sku: z.string().trim().min(1, "SKU is required").max(64),
  price: z.coerce.number().nonnegative("Price cannot be negative"),
  stock: z.coerce.number().int().nonnegative().default(0),
  /// Aggregate grading such as "20 mm"; empty string clears it.
  grade: z.union([z.string().trim().max(30), z.literal("")]).optional(),
  /// Upper bound of a quoted range. Must sit above `price`, checked below.
  priceMax: z.coerce.number().nonnegative().nullable().optional(),
  /// Whole-number percent off `price`. null/0 clears it. Mutually exclusive
  /// with discountAmount.
  discountPercent: z.coerce.number().int().min(0).max(100).nullable().optional(),
  /// Flat rupee amount off `price`. null/0 clears it. Mutually exclusive
  /// with discountPercent.
  discountAmount: z.coerce.number().nonnegative().nullable().optional(),
}).refine(
  (v) => v.priceMax == null || v.priceMax >= v.price,
  { message: "Maximum price must be at least the minimum price", path: ["priceMax"] }
).refine(
  (v) => !(v.discountPercent && v.discountAmount),
  { message: "Set either a percent or an amount discount, not both", path: ["discountAmount"] }
).refine(
  (v) => v.discountAmount == null || v.discountAmount <= v.price,
  { message: "Discount amount cannot exceed the price", path: ["discountAmount"] }
);

const datasheetUrlSchema = z.union([z.url("Enter a valid URL").max(500), z.literal("")]);

// HSN (goods) and SAC (services) codes are 4-8 digit numerics.
const hsnCodeSchema = z.union([
  z.string().trim().regex(/^\d{4,8}$/, "HSN/SAC must be 4 to 8 digits"),
  z.literal(""),
]);

export const createProductSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(200),
  description: z.string().trim().max(5000).optional(),
  /// Optional translations. Empty string clears the field back to null.
  descriptionHi: z.string().trim().max(5000).optional(),
  descriptionMr: z.string().trim().max(5000).optional(),
  enquiryOnly: z.boolean().optional(),
  datasheetUrl: datasheetUrlSchema.optional(),
  hsnCode: hsnCodeSchema.optional(),
  categoryId: z.string().uuid("Invalid category"),
  status: productStatusSchema.optional().default("DRAFT"),
  /// "Most Loved" position — lower numbers appear first. null removes the
  /// product from Most Loved; leaving it out changes nothing.
  featuredRank: z.number().int().min(0).max(9999).nullable().optional(),
  variants: z.array(variantSchema).min(1, "At least one variant is required"),
});

export const updateProductSchema = z.object({
  name: z.string().trim().min(2).max(200).optional(),
  description: z.string().trim().max(5000).optional(),
  /// Optional translations. Empty string clears the field back to null.
  descriptionHi: z.string().trim().max(5000).optional(),
  descriptionMr: z.string().trim().max(5000).optional(),
  enquiryOnly: z.boolean().optional(),
  datasheetUrl: datasheetUrlSchema.optional(),
  hsnCode: hsnCodeSchema.optional(),
  categoryId: z.string().uuid().optional(),
  status: productStatusSchema.optional(),
  /// "Most Loved" position — lower numbers appear first. null removes the
  /// product from Most Loved; leaving it out changes nothing.
  featuredRank: z.number().int().min(0).max(9999).nullable().optional(),
});

export const createVariantSchema = variantSchema;

export const updateVariantSchema = z.object({
  unit: unitTypeSchema.optional(),
  value: z.coerce.number().positive().optional(),
  sku: z.string().trim().min(1).max(64).optional(),
  price: z.coerce.number().nonnegative().optional(),
  grade: z.union([z.string().trim().max(30), z.literal("")]).optional(),
  priceMax: z.coerce.number().nonnegative().nullable().optional(),
  discountPercent: z.coerce.number().int().min(0).max(100).nullable().optional(),
  discountAmount: z.coerce.number().nonnegative().nullable().optional(),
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
}).refine(
  (v) => !(v.discountPercent && v.discountAmount),
  { message: "Set either a percent or an amount discount, not both", path: ["discountAmount"] }
);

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

/** Comma-separated variant ids, used to hydrate a guest's local cart. */
export const variantsByIdsQuerySchema = z.object({
  ids: z
    .string()
    .trim()
    .min(1, "ids is required")
    .transform((raw) => raw.split(",").map((id) => id.trim()).filter(Boolean))
    // Bounded so the endpoint can't be used to dump the whole catalogue.
    .refine((ids) => ids.length > 0 && ids.length <= 50, "Between 1 and 50 ids")
    .refine(
      (ids) => ids.every((id) => z.string().uuid().safeParse(id).success),
      "Every id must be a valid uuid"
    ),
});

export const listProductsQuerySchema = z.object({
  category: z.string().trim().max(200).optional(),
  search: z.string().trim().max(200).optional(),
  status: productStatusSchema.optional(),
  /** "Most Loved" filter — only products with a featuredRank set. */
  featured: z.coerce.boolean().optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type CreateVariantInput = z.infer<typeof createVariantSchema>;
export type UpdateVariantInput = z.infer<typeof updateVariantSchema>;
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;
