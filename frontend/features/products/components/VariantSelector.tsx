"use client";

import { cn } from "@/lib/utils";
import { ProductVariant } from "../types/product.types";
import { formatVariantOption } from "../utils/format";
import { useLanguage } from "@/features/i18n/context/LanguageContext";

interface VariantSelectorProps {
  variants: ProductVariant[];
  selectedId: string;
  onSelect: (variantId: string) => void;
  /**
   * Quote-only products carry no stock, so the usual "0 in stock means you
   * can't pick this" rule would disable every option and leave the customer
   * unable to say which size they're enquiring about.
   */
  enquiryOnly?: boolean;
}

export default function VariantSelector({
  variants,
  selectedId,
  onSelect,
  enquiryOnly = false,
}: VariantSelectorProps) {
  const { t, language } = useLanguage();

  // Graded aggregate has to sort numerically. The database orders variants by
  // `value`, which is 1 for every grade of the same sand, so without this the
  // buttons come back in insertion order — and sorting the label as text puts
  // "100 mm" between "10 mm" and "20 mm".
  const ordered = [...variants].sort((a, b) => {
    const gradeOf = (v: ProductVariant) =>
      v.grade ? parseFloat(v.grade) : Number.NaN;
    const ga = gradeOf(a);
    const gb = gradeOf(b);
    if (Number.isFinite(ga) && Number.isFinite(gb)) return ga - gb;
    return a.value - b.value;
  });

  return (
    <div className="flex flex-wrap gap-2">
      {ordered.map((variant) => {
        const soldOut = !enquiryOnly && variant.stock === 0;
        const disabled = !variant.isActive || soldOut;
        const selected = selectedId === variant.id;

        return (
          <button
            key={variant.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(variant.id)}
            aria-pressed={selected}
            className={cn(
              "rounded-xl border px-4 py-2 text-sm font-medium transition-colors",
              selected
                ? "border-brand bg-brand-solid text-white"
                : "border-ink-200 text-ink-700 hover:bg-ink-50",
              disabled && "cursor-not-allowed opacity-40"
            )}
          >
            {formatVariantOption(variant, language)}
            {soldOut && (
              <span className="ml-1.5 text-xs font-normal">
                ({t("products.outOfStock")})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
