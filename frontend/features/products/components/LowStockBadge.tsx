import { AlertTriangle } from "lucide-react";

import { isLowStock } from "../constants";

interface LowStockBadgeProps {
  stock: number;
  /** Per-variant override; falls back to the global default when unset. */
  lowStockThreshold?: number | null;
}

export default function LowStockBadge({
  stock,
  lowStockThreshold,
}: LowStockBadgeProps) {
  if (stock === 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
        <AlertTriangle className="h-3 w-3" /> Out of stock
      </span>
    );
  }

  if (isLowStock(stock, lowStockThreshold)) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-medium text-orange-700">
        <AlertTriangle className="h-3 w-3" /> Low stock
      </span>
    );
  }

  return null;
}
