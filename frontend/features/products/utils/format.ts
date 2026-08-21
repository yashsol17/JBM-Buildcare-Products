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
};

export const formatVariantLabel = (unit: string, value: number): string => {
  const formattedValue = Number.isInteger(value) ? value : value.toFixed(2);
  return `${formattedValue} ${UNIT_LABELS[unit] ?? unit}`;
};
