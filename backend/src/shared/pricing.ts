import { Prisma } from "@prisma/client";

/**
 * The price a customer actually pays after any discount — used both when
 * charging at checkout and anywhere else that needs the real rate rather
 * than the pre-discount list price. Never applied on top of itself: this is
 * the single place the percent-off math happens, so the amount shown on the
 * storefront and the amount actually charged can't drift apart.
 */
export const getEffectivePrice = (
  price: Prisma.Decimal,
  discountPercent: number | null
): Prisma.Decimal => {
  if (!discountPercent) return price;

  const multiplier = new Prisma.Decimal(100).minus(discountPercent).div(100);
  return price.mul(multiplier).toDecimalPlaces(2);
};
