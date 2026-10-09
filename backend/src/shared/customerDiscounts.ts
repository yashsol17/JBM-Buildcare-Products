import { Prisma, PrismaClient } from "@prisma/client";

import { prisma } from "../database/prisma.js";

export interface CustomerDiscountOverride {
  discountPercent: number | null;
  discountAmount: Prisma.Decimal | null;
}

/**
 * Per-customer "VIP pricing" only ever applies to a customer an admin has
 * explicitly flagged VIP (`User.vipOverride === true`) — never to the
 * automatic, spend-based VIP segment used elsewhere in the CRM. That keeps
 * VIP pricing a deliberate admin action on both ends: who counts as VIP, and
 * what they're discounted on. Returns an empty map for a guest, a non-VIP
 * customer, or one with no assignments — the caller can then skip merging
 * entirely.
 */
export const getActiveCustomerDiscounts = async (
  userId: string | undefined,
  variantIds: string[],
  db: Prisma.TransactionClient | PrismaClient = prisma
): Promise<Map<string, CustomerDiscountOverride>> => {
  if (!userId || variantIds.length === 0) return new Map();

  const user = await db.user.findUnique({
    where: { id: userId },
    select: { vipOverride: true },
  });
  if (user?.vipOverride !== true) return new Map();

  const rows = await db.customerDiscount.findMany({
    where: { customerId: userId, variantId: { in: variantIds } },
  });

  return new Map(
    rows.map((r) => [r.variantId, { discountPercent: r.discountPercent, discountAmount: r.discountAmount }])
  );
};

/**
 * Bakes a customer's override directly onto the variant's own discount
 * fields, replacing (not stacking with) the storewide discount. Downstream
 * code — getEffectivePrice, the frontend's price formatting — reads those
 * same fields either way, so nothing else has to know this customer-specific
 * path exists.
 */
export const mergeVariantDiscount = <
  V extends { id: string; discountPercent: number | null; discountAmount: Prisma.Decimal | null },
>(
  variant: V,
  overrides: Map<string, CustomerDiscountOverride>
): V => {
  const override = overrides.get(variant.id);
  if (!override) return variant;
  return { ...variant, discountPercent: override.discountPercent, discountAmount: override.discountAmount };
};
