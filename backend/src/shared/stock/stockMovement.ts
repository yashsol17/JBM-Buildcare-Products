import { Prisma, StockChangeReason } from "@prisma/client";

import { prisma } from "../../database/prisma.js";

/**
 * Accepts either the shared client or an in-flight transaction client, so a
 * movement can be recorded atomically alongside the stock change that caused
 * it (e.g. inside the checkout transaction).
 */
type Db = Prisma.TransactionClient | typeof prisma;

export interface StockActor {
  id: string;
  name: string;
}

interface RecordStockMovementInput {
  db?: Db;
  variant: {
    id: string;
    sku: string;
    unit: string;
    value: number;
  };
  productName: string;
  previousStock: number;
  newStock: number;
  reason: StockChangeReason;
  note?: string;
  /** Batch/lot metadata for a new stock arrival — only meaningful for MANUAL_EDIT. */
  batchNumber?: string;
  manufacturingDate?: Date;
  expiryDate?: Date;
  managerName?: string;
  /** Null for customer-driven changes (a shopper placing or cancelling an order). */
  actor: StockActor | null;
}

export const recordStockMovement = async ({
  db = prisma,
  variant,
  productName,
  previousStock,
  newStock,
  reason,
  note,
  batchNumber,
  manufacturingDate,
  expiryDate,
  managerName,
  actor,
}: RecordStockMovementInput) => {
  // Nothing moved — don't clutter the audit trail (e.g. a variant edit that
  // only changed the price).
  if (previousStock === newStock) return;

  await db.stockMovement.create({
    data: {
      variantId: variant.id,
      productName,
      variantLabel: `${variant.value} ${variant.unit}`,
      sku: variant.sku,
      previousStock,
      newStock,
      change: newStock - previousStock,
      reason,
      note,
      batchNumber,
      manufacturingDate,
      expiryDate,
      managerName,
      userId: actor?.id ?? null,
      userName: actor?.name ?? "Customer",
    },
  });
};

export interface ListStockMovementsQuery {
  variantId?: string;
  limit: number;
}

export const listStockMovements = async (query: ListStockMovementsQuery) => {
  return prisma.stockMovement.findMany({
    where: query.variantId ? { variantId: query.variantId } : {},
    orderBy: { createdAt: "desc" },
    take: query.limit,
  });
};
