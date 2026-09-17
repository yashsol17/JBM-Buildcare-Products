"use client";

import { useT } from "@/features/i18n/context/LanguageContext";
import { formatPrice, getDiscountPercentLabel, getEffectivePrice } from "../utils/format";

interface DiscountedPriceProps {
  price: string | number;
  discountPercent?: number | null;
  discountAmount?: string | number | null;
  /** "card" for the smaller catalogue-grid treatment, "detail" for the
   *  larger product-page price block. */
  size?: "card" | "detail";
  className?: string;
}

/**
 * Amazon-style price block: current price, struck-through original, and a
 * percent-off badge — only when there's actually a discount to show. Reused
 * on the product card and the product detail page so the two never drift
 * out of sync with each other or with getEffectivePrice's own math.
 */
export default function DiscountedPrice({
  price,
  discountPercent,
  discountAmount,
  size = "card",
  className = "",
}: DiscountedPriceProps) {
  const t = useT();
  const effective = getEffectivePrice(price, discountPercent, discountAmount);
  const percentLabel = getDiscountPercentLabel(price, discountPercent, discountAmount);
  const hasDiscount = percentLabel !== null && percentLabel > 0;

  if (!hasDiscount) {
    return (
      <p
        className={`font-bold ${size === "detail" ? "text-3xl text-ink-800" : "text-brand"} ${className}`}
      >
        {formatPrice(effective)}
      </p>
    );
  }

  return (
    <div className={className}>
      <div
        className={`flex flex-wrap items-baseline gap-2 ${size === "detail" ? "" : ""}`}
      >
        <span
          className={`font-bold text-brand ${size === "detail" ? "text-3xl" : "text-base"}`}
        >
          {formatPrice(effective)}
        </span>
        <span
          className={`text-ink-400 line-through ${size === "detail" ? "text-lg" : "text-xs"}`}
        >
          {formatPrice(price)}
        </span>
        <span
          className={`rounded-full bg-green-100 font-semibold text-green-700 ${
            size === "detail" ? "px-2.5 py-1 text-sm" : "px-1.5 py-0.5 text-[11px]"
          }`}
        >
          {t("products.percentOff", { percent: percentLabel })}
        </span>
      </div>
    </div>
  );
}
