const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export const formatPrice = (price: string | number): string => {
  const numeric = typeof price === "string" ? parseFloat(price) : price;
  return currencyFormatter.format(Number.isFinite(numeric) ? numeric : 0);
};

const UNIT_LABELS: Record<string, string> = {
  KG: "kg",
  GRAM: "g",
  LITRE: "L",
  ML: "ml",
  PIECE: "pc",
  CUBIC_METRE: "m³",
  BAG: "bag",
};

// Pack sizes are read aloud on site, so the unit follows the reader's
// language even though the product name doesn't: "20 किलो", not "20 kg".
const UNIT_LABELS_HI: Record<string, string> = {
  KG: "किलो",
  GRAM: "ग्राम",
  LITRE: "लीटर",
  ML: "मिली",
  PIECE: "नग",
  CUBIC_METRE: "घन मीटर",
  BAG: "बैग",
};

const UNIT_LABELS_MR: Record<string, string> = {
  KG: "किलो",
  GRAM: "ग्रॅम",
  LITRE: "लिटर",
  ML: "मिली",
  PIECE: "नग",
  CUBIC_METRE: "घन मीटर",
  BAG: "बॅग",
};

const UNIT_LABELS_BY_LANGUAGE: Record<string, Record<string, string>> = {
  en: UNIT_LABELS,
  hi: UNIT_LABELS_HI,
  mr: UNIT_LABELS_MR,
};

export const formatVariantLabel = (
  unit: string,
  value: number,
  language: "en" | "hi" | "mr" = "en"
): string => {
  const formattedValue = Number.isInteger(value) ? value : value.toFixed(2);
  const labels = UNIT_LABELS_BY_LANGUAGE[language] ?? UNIT_LABELS;
  return `${formattedValue} ${labels[unit] ?? UNIT_LABELS[unit] ?? unit}`;
};

/**
 * How a variant is labelled in a picker.
 *
 * A graded aggregate leads with its grade — "20 mm" is what a customer asks
 * for, and every grade of the same sand costs the same per cubic metre, so
 * showing "1 m³" six times would give them nothing to choose between.
 */
export const formatVariantOption = (
  variant: { unit: string; value: number; grade?: string | null },
  language: "en" | "hi" | "mr" = "en"
): string =>
  variant.grade?.trim()
    ? variant.grade
    : formatVariantLabel(variant.unit, variant.value, language);

/**
 * The price a customer actually pays after any discount. Mirrors the
 * backend's shared/pricing.ts exactly (flat amount takes priority over
 * percent, rounded to 2 decimal places, never below zero) so what's shown
 * here never drifts from what's charged at checkout.
 */
export const getEffectivePrice = (
  price: string | number,
  discountPercent?: number | null,
  discountAmount?: string | number | null
): number => {
  const base = typeof price === "string" ? parseFloat(price) : price;

  if (discountAmount) {
    const amount = typeof discountAmount === "string" ? parseFloat(discountAmount) : discountAmount;
    return Math.max(0, Math.round((base - amount) * 100) / 100);
  }

  if (discountPercent) {
    return Math.round(base * (100 - discountPercent)) / 100;
  }

  return base;
};

/** The percent-off value to show in a badge, whichever discount mode is set. */
export const getDiscountPercentLabel = (
  price: string | number,
  discountPercent?: number | null,
  discountAmount?: string | number | null
): number | null => {
  if (discountPercent) return discountPercent;

  if (discountAmount) {
    const base = typeof price === "string" ? parseFloat(price) : price;
    const amount = typeof discountAmount === "string" ? parseFloat(discountAmount) : discountAmount;
    if (base <= 0) return null;
    return Math.round((amount / base) * 100);
  }

  return null;
};

/**
 * Price as shown to a customer: a firm rate, or the range it sits in.
 * Ranges are never purchasable, so this is display-only.
 */
export const formatPriceRange = (
  price: string | number,
  priceMax?: string | number | null
): string => {
  if (priceMax == null || priceMax === "") return formatPrice(price);

  const low = typeof price === "string" ? parseFloat(price) : price;
  const high = typeof priceMax === "string" ? parseFloat(priceMax) : priceMax;
  if (!Number.isFinite(high) || high <= low) return formatPrice(price);

  return `${formatPrice(low)} – ${formatPrice(high)}`;
};
