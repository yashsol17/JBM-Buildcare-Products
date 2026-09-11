import { Prisma, RawMaterialChangeReason } from "@prisma/client";

import { prisma } from "../../database/prisma.js";
import { StockActor } from "./stockMovement.js";

type Db = Prisma.TransactionClient | typeof prisma;

interface RecordRawMaterialMovementInput {
  db?: Db;
  material: {
    id: string;
    sku: string | null;
    unit: string;
  };
  materialName: string;
  previousStock: number;
  newStock: number;
  reason: RawMaterialChangeReason;
  note?: string;
  actor: StockActor;
}

export const recordRawMaterialMovement = async ({
  db = prisma,
  material,
  materialName,
  previousStock,
  newStock,
  reason,
  note,
  actor,
}: RecordRawMaterialMovementInput) => {
  // Nothing moved — don't clutter the audit trail (e.g. an edit that only
  // changed the supplier or notes).
  if (previousStock === newStock) return;

  await db.rawMaterialMovement.create({
    data: {
      rawMaterialId: material.id,
      materialName,
      unit: material.unit as Prisma.RawMaterialMovementCreateInput["unit"],
      sku: material.sku,
      previousStock,
      newStock,
      change: newStock - previousStock,
      reason,
      note,
      userId: actor.id,
      userName: actor.name,
    },
  });
};

export interface ListRawMaterialMovementsQuery {
  rawMaterialId?: string;
  limit: number;
}

export const listRawMaterialMovements = async (
  query: ListRawMaterialMovementsQuery
) => {
  return prisma.rawMaterialMovement.findMany({
    where: query.rawMaterialId ? { rawMaterialId: query.rawMaterialId } : {},
    orderBy: { createdAt: "desc" },
    take: query.limit,
  });
};
