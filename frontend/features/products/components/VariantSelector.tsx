"use client";

import { cn } from "@/lib/utils";
import { ProductVariant } from "../types/product.types";
import { formatVariantLabel } from "../utils/format";

interface VariantSelectorProps {
  variants: ProductVariant[];
  selectedId: string;
  onSelect: (variantId: string) => void;
}

export default function VariantSelector({
  variants,
  selectedId,
  onSelect,
}: VariantSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {variants.map((variant) => (
        <button
          key={variant.id}
          disabled={!variant.isActive || variant.stock === 0}
          onClick={() => onSelect(variant.id)}
          className={cn(
            "rounded-xl border px-4 py-2 text-sm font-medium transition-colors",
            selectedId === variant.id
              ? "border-[#214B8F] bg-[#214B8F] text-white"
              : "border-slate-200 text-slate-700 hover:bg-slate-50",
            (!variant.isActive || variant.stock === 0) &&
              "cursor-not-allowed opacity-40"
          )}
        >
          {formatVariantLabel(variant.unit, variant.value)}
          {variant.stock === 0 && " (Out of stock)"}
        </button>
      ))}
    </div>
  );
}
