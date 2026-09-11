import { api, API_BASE_URL } from "@/lib/api";
import { RawMaterial, RawMaterialMovement } from "../types/raw-material.types";

interface RawMaterialResponse {
  success: boolean;
  data: { material: RawMaterial };
}

interface RawMaterialListResponse {
  success: boolean;
  data: { materials: RawMaterial[] };
}

export const listRawMaterials = (search?: string) => {
  const query = search ? `?search=${encodeURIComponent(search)}` : "";
  return api.get<RawMaterialListResponse>(`/raw-materials${query}`);
};

export interface CreateRawMaterialInput {
  name: string;
  unit: string;
  sku?: string;
  stock: number;
  lowStockThreshold?: number | null;
  supplier?: string;
  notes?: string;
}

export const createRawMaterial = (data: CreateRawMaterialInput) =>
  api.post<RawMaterialResponse>("/raw-materials", data);

export interface UpdateRawMaterialInput {
  name?: string;
  unit?: string;
  sku?: string;
  stock?: number;
  lowStockThreshold?: number | null;
  supplier?: string;
  notes?: string;
  note?: string;
}

export const updateRawMaterial = (id: string, data: UpdateRawMaterialInput) =>
  api.patch<RawMaterialResponse>(`/raw-materials/${id}`, data);

export const deleteRawMaterial = (id: string) =>
  api.del<{ success: boolean; message: string }>(`/raw-materials/${id}`);

export const RAW_MATERIALS_EXPORT_URL = `${API_BASE_URL}/raw-materials/export`;

export interface ImportRawMaterialsResult {
  updated: string[];
  notFound: string[];
  invalid: { row: string; reason: string }[];
}

export const importRawMaterialsCsv = (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  return api.upload<{ success: boolean; data: ImportRawMaterialsResult }>(
    "/raw-materials/import",
    formData
  );
};

interface RawMaterialHistoryResponse {
  success: boolean;
  data: { movements: RawMaterialMovement[] };
}

export const listRawMaterialHistory = (
  params: { rawMaterialId?: string; limit?: number } = {}
) => {
  const query = new URLSearchParams();
  if (params.rawMaterialId) query.set("rawMaterialId", params.rawMaterialId);
  if (params.limit) query.set("limit", String(params.limit));
  const qs = query.toString();
  return api.get<RawMaterialHistoryResponse>(
    `/raw-materials/history${qs ? `?${qs}` : ""}`
  );
};
