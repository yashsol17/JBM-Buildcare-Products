import { Prisma } from "@prisma/client";

/**
 * The price a customer actually pays after any discount — used both when
 * charging at checkout and anywhere else that needs the real rate rather
 * than the pre-discount list price. Never applied on top of itself: this is
 * the single place the discount math happens, so the amount shown on the
 * storefront and the amount actually charged can't drift apart.
 *
 * A variant carries at most one discount mode: a flat rupee amount takes
 * priority if both are somehow set (validation should prevent that), else a
 * percentage. Never dips below zero.
 */
export const getEffectivePrice = (
  price: Prisma.Decimal,
  discountPercent: number | null,
  discountAmount: Prisma.Decimal | null = null
): Prisma.Decimal => {
  if (discountAmount) {
    const result = price.minus(discountAmount);
    return (result.isNegative() ? new Prisma.Decimal(0) : result).toDecimalPlaces(2);
  }

  if (discountPercent) {
    const multiplier = new Prisma.Decimal(100).minus(discountPercent).div(100);
    return price.mul(multiplier).toDecimalPlaces(2);
  }

  return price;
};
