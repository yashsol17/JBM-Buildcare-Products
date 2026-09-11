export type UnitType =
  | "KG"
  | "GRAM"
  | "LITRE"
  | "ML"
  | "PIECE"
  | "CUBIC_METRE"
  | "BAG";

export interface RawMaterial {
  id: string;
  name: string;
  unit: UnitType;
  sku: string | null;
  stock: number;
  lowStockThreshold: number | null;
  supplier: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export type RawMaterialChangeReason =
  | "MANUAL_EDIT"
  | "CSV_IMPORT"
  | "RESTOCKED"
  | "CONSUMED";

export interface RawMaterialMovement {
  id: string;
  rawMaterialId: string | null;
  materialName: string;
  unit: UnitType;
  sku: string | null;
  previousStock: number;
  newStock: number;
  change: number;
  reason: RawMaterialChangeReason;
  note: string | null;
  userId: string | null;
  userName: string;
  createdAt: string;
}
