import { Prisma } from "@prisma/client";

import { prisma } from "../../database/prisma.js";
import { AppError } from "../../shared/errors/AppError.js";
import { toCsv, parseCsv } from "../../utils/csv.js";
import {
  recordRawMaterialMovement,
  listRawMaterialMovements as listMovements,
  ListRawMaterialMovementsQuery,
} from "../../shared/stock/rawMaterialMovement.js";
import { StockActor } from "../../shared/stock/stockMovement.js";

import {
  CreateRawMaterialInput,
  UpdateRawMaterialInput,
  ListRawMaterialsQuery,
} from "./raw-materials.validation.js";

const getRawMaterialOr404 = async (id: string) => {
  const material = await prisma.rawMaterial.findFirst({
    where: { id, deletedAt: null },
  });

  if (!material) {
    throw new AppError("Raw material not found", 404, "RAW_MATERIAL_NOT_FOUND");
  }

  return material;
};

export const listRawMaterials = async (query: ListRawMaterialsQuery) => {
  return prisma.rawMaterial.findMany({
    where: {
      deletedAt: null,
      ...(query.search
        ? { name: { contains: query.search, mode: "insensitive" } }
        : {}),
    },
    orderBy: { stock: "asc" },
  });
};

export const createRawMaterial = async (
  data: CreateRawMaterialInput,
  actor: StockActor
) => {
  if (data.sku) {
    const existing = await prisma.rawMaterial.findUnique({
      where: { sku: data.sku },
    });
    if (existing) {
      throw new AppError("SKU already in use", 409, "SKU_TAKEN");
    }
  }

  const material = await prisma.rawMaterial.create({
    data: {
      name: data.name,
      unit: data.unit,
      sku: data.sku || null,
      stock: data.stock,
      lowStockThreshold: data.lowStockThreshold ?? null,
      supplier: data.supplier || null,
      notes: data.notes || null,
    },
  });

  if (data.stock > 0) {
    await recordRawMaterialMovement({
      material,
      materialName: material.name,
      previousStock: 0,
      newStock: material.stock,
      reason: "MANUAL_EDIT",
      actor,
    });
  }

  return material;
};

export const updateRawMaterial = async (
  id: string,
  data: UpdateRawMaterialInput,
  actor: StockActor
) => {
  const material = await getRawMaterialOr404(id);

  if (data.sku && data.sku !== material.sku) {
    const existing = await prisma.rawMaterial.findUnique({
      where: { sku: data.sku },
    });
    if (existing) {
      throw new AppError("SKU already in use", 409, "SKU_TAKEN");
    }
  }

  const { note, ...fields } = data;

  const updated = await prisma.rawMaterial.update({
    where: { id },
    data: {
      ...fields,
      sku: fields.sku === "" ? null : fields.sku,
      supplier: fields.supplier === "" ? null : fields.supplier,
      notes: fields.notes === "" ? null : fields.notes,
      unit: fields.unit as Prisma.RawMaterialUpdateInput["unit"],
    },
  });

  await recordRawMaterialMovement({
    material: updated,
    materialName: updated.name,
    previousStock: material.stock,
    newStock: updated.stock,
    reason: "MANUAL_EDIT",
    note,
    actor,
  });

  return updated;
};

export const deleteRawMaterial = async (id: string) => {
  await getRawMaterialOr404(id);

  await prisma.rawMaterial.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  return { success: true, message: "Raw material deleted" };
};

export const exportRawMaterialsCsv = async () => {
  const materials = await listRawMaterials({});

  return toCsv(
    materials.map((m) => ({
      sku: m.sku ?? "",
      name: m.name,
      unit: m.unit,
      stock: m.stock,
      // Blank means "use the default" — re-importing a blank leaves it unset.
      lowStockThreshold: m.lowStockThreshold ?? "",
      supplier: m.supplier ?? "",
    }))
  );
};

interface ImportRawMaterialsResult {
  updated: string[];
  notFound: string[];
  invalid: { row: string; reason: string }[];
}

export const importRawMaterialsCsv = async (
  buffer: Buffer,
  actor: StockActor
): Promise<ImportRawMaterialsResult> => {
  let rows: Record<string, string>[];

  try {
    rows = parseCsv(buffer);
  } catch {
    throw new AppError(
      "Could not parse the CSV file. Make sure it's a valid CSV with a header row.",
      400,
      "INVALID_CSV"
    );
  }

  const result: ImportRawMaterialsResult = {
    updated: [],
    notFound: [],
    invalid: [],
  };

  for (const row of rows) {
    // Rows are matched by SKU when present, falling back to an exact name
    // match — raw materials aren't required to have a SKU.
    const sku = row.sku?.trim();
    const name = row.name?.trim();
    const rowLabel = sku || name || "(blank)";

    if (!sku && !name) {
      result.invalid.push({ row: rowLabel, reason: "Missing sku and name" });
      continue;
    }

    const material = await prisma.rawMaterial.findFirst({
      where: sku
        ? { sku, deletedAt: null }
        : { name: { equals: name, mode: "insensitive" }, deletedAt: null },
    });

    if (!material) {
      result.notFound.push(rowLabel);
      continue;
    }

    const data: { stock?: number; lowStockThreshold?: number | null } = {};

    if (row.stock !== undefined && row.stock !== "") {
      const stock = Number(row.stock);
      if (!Number.isFinite(stock) || stock < 0 || !Number.isInteger(stock)) {
        result.invalid.push({ row: rowLabel, reason: `Invalid stock value "${row.stock}"` });
        continue;
      }
      data.stock = stock;
    }

    if (row.lowstockthreshold !== undefined) {
      const raw = row.lowstockthreshold.trim();
      if (raw === "") {
        data.lowStockThreshold = null;
      } else {
        const threshold = Number(raw);
        if (!Number.isFinite(threshold) || threshold < 0 || !Number.isInteger(threshold)) {
          result.invalid.push({
            row: rowLabel,
            reason: `Invalid lowStockThreshold value "${row.lowstockthreshold}"`,
          });
          continue;
        }
        data.lowStockThreshold = threshold;
      }
    }

    if (Object.keys(data).length === 0) {
      result.invalid.push({
        row: rowLabel,
        reason: "No stock or lowStockThreshold column to update",
      });
      continue;
    }

    await prisma.rawMaterial.update({ where: { id: material.id }, data });

    if (data.stock !== undefined) {
      await recordRawMaterialMovement({
        material,
        materialName: material.name,
        previousStock: material.stock,
        newStock: data.stock,
        reason: "CSV_IMPORT",
        actor,
      });
    }

    result.updated.push(rowLabel);
  }

  return result;
};

export const listRawMaterialHistory = (query: ListRawMaterialMovementsQuery) =>
  listMovements(query);
