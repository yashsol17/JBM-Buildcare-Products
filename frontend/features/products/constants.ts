/**
 * Fallback "low stock" trigger for variants where an Admin hasn't set an
 * explicit `lowStockThreshold`.
 *
 * Keep in sync with DEFAULT_LOW_STOCK_THRESHOLD in
 * backend/src/constants/inventory.constants.ts.
 */
export const DEFAULT_LOW_STOCK_THRESHOLD = 10;

/** A variant is "low" when stock falls below its own threshold, or the default. */
export const isLowStock = (
  stock: number,
  lowStockThreshold?: number | null
): boolean => stock < (lowStockThreshold ?? DEFAULT_LOW_STOCK_THRESHOLD);
