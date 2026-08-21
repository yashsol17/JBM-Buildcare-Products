/**
 * Fallback "low stock" trigger used when a variant has no explicit
 * `lowStockThreshold` set by an Admin.
 *
 * Keep in sync with DEFAULT_LOW_STOCK_THRESHOLD in
 * frontend/features/products/constants.ts.
 */
export const DEFAULT_LOW_STOCK_THRESHOLD = 10;

/** A variant is "low" when stock falls below its own threshold, or the default. */
export const isLowStock = (
  stock: number,
  lowStockThreshold: number | null | undefined
): boolean => stock < (lowStockThreshold ?? DEFAULT_LOW_STOCK_THRESHOLD);
