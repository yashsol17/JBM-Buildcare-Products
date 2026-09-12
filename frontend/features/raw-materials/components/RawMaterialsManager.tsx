"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Plus, Search, Trash2, Upload } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Tooltip from "@/components/ui/tooltip";
import { ApiError } from "@/lib/api";
import LowStockBadge from "@/features/products/components/LowStockBadge";
import { DEFAULT_LOW_STOCK_THRESHOLD } from "@/features/products/constants";
import {
  RAW_MATERIALS_EXPORT_URL,
  ImportRawMaterialsResult,
  createRawMaterial,
  deleteRawMaterial,
  importRawMaterialsCsv,
  listRawMaterials,
  updateRawMaterial,
} from "../api/raw-materials.api";
import { RawMaterial, UnitType } from "../types/raw-material.types";
import { SpinnerBlock } from "@/components/ui/spinner";

const UNIT_OPTIONS: UnitType[] = [
  "KG",
  "GRAM",
  "LITRE",
  "ML",
  "PIECE",
  "CUBIC_METRE",
  "BAG",
];

export default function RawMaterialsManager() {
  const [materials, setMaterials] = useState<RawMaterial[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportRawMaterialsResult | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newUnit, setNewUnit] = useState<UnitType>("KG");
  const [newStock, setNewStock] = useState("0");
  const [newSupplier, setNewSupplier] = useState("");
  const [adding, setAdding] = useState(false);

  const refresh = () => {
    listRawMaterials()
      .then((res) => setMaterials(res.data.materials))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Failed to load raw materials")
      )
      .finally(() => setLoading(false));
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(refresh, []);

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setImportResult(null);
    setImporting(true);

    try {
      const res = await importRawMaterialsCsv(file);
      setImportResult(res.data);
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Import failed");
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleStockChange = async (material: RawMaterial, newStockValue: number) => {
    if (newStockValue === material.stock) return;

    setError(null);
    try {
      await updateRawMaterial(material.id, { stock: newStockValue });
      setMaterials((prev) =>
        prev.map((m) => (m.id === material.id ? { ...m, stock: newStockValue } : m))
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update stock");
    }
  };

  const handleThresholdChange = async (material: RawMaterial, raw: string) => {
    const next = raw.trim() === "" ? null : Number(raw);

    if (next !== null && (!Number.isInteger(next) || next < 0)) {
      setError("Low-stock level must be a whole number of 0 or more");
      return;
    }
    if (next === material.lowStockThreshold) return;

    setError(null);
    try {
      await updateRawMaterial(material.id, { lowStockThreshold: next });
      setMaterials((prev) =>
        prev.map((m) =>
          m.id === material.id ? { ...m, lowStockThreshold: next } : m
        )
      );
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not update low-stock level"
      );
    }
  };

  const handleDelete = async (material: RawMaterial) => {
    if (!confirm(`Delete "${material.name}"? This can't be undone.`)) return;

    setError(null);
    try {
      await deleteRawMaterial(material.id);
      setMaterials((prev) => prev.filter((m) => m.id !== material.id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete material");
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const stock = Number(newStock);
    if (!Number.isInteger(stock) || stock < 0) {
      setError("Starting stock must be a whole number of 0 or more");
      return;
    }

    setAdding(true);
    try {
      const res = await createRawMaterial({
        name: newName,
        unit: newUnit,
        stock,
        supplier: newSupplier || undefined,
      });
      setMaterials((prev) => [...prev, res.data.material]);
      setNewName("");
      setNewUnit("KG");
      setNewStock("0");
      setNewSupplier("");
      setShowAddForm(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not add material");
    } finally {
      setAdding(false);
    }
  };

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return materials;
    return materials.filter(
      (m) =>
        m.name.toLowerCase().includes(term) ||
        m.sku?.toLowerCase().includes(term) ||
        m.supplier?.toLowerCase().includes(term)
    );
  }, [materials, search]);

  return (
    <div>
      <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-bold text-brand">Raw Stock</h2>
        <div className="relative sm:w-56">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <Input
            placeholder="Search materials..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 rounded-xl pl-9"
          />
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Button
          type="button"
          size="sm"
          onClick={() => setShowAddForm((v) => !v)}
          className="rounded-xl bg-brand-solid hover:bg-brand-solid-hover"
        >
          <Plus className="mr-1.5 h-4 w-4" /> Add material
        </Button>
        <Tooltip content="Download raw material stock as a CSV file">
          <a href={RAW_MATERIALS_EXPORT_URL}>
            <Button type="button" size="sm" variant="outline" className="rounded-xl">
              <Download className="mr-1.5 h-4 w-4" /> Export CSV
            </Button>
          </a>
        </Tooltip>
        <Tooltip content="Update stock in bulk from a CSV file, matched by SKU or name">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={importing}
            onClick={() => fileInputRef.current?.click()}
            className="rounded-xl"
          >
            <Upload className="mr-1.5 h-4 w-4" />
            {importing ? "Importing..." : "Import CSV"}
          </Button>
        </Tooltip>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleImportFile}
          className="hidden"
        />
      </div>

      {showAddForm && (
        <Card className="mb-6 rounded-2xl border border-ink-200 p-5">
          <form onSubmit={handleAdd} className="grid gap-3 sm:grid-cols-4">
            <Input
              placeholder="Material name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
              className="h-10 rounded-xl sm:col-span-2"
            />
            <select
              value={newUnit}
              onChange={(e) => setNewUnit(e.target.value as UnitType)}
              className="h-10 rounded-xl border border-input bg-transparent px-3 text-sm"
            >
              {UNIT_OPTIONS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
            <Input
              type="number"
              min={0}
              placeholder="Starting stock"
              value={newStock}
              onChange={(e) => setNewStock(e.target.value)}
              className="h-10 rounded-xl"
            />
            <Input
              placeholder="Supplier (optional)"
              value={newSupplier}
              onChange={(e) => setNewSupplier(e.target.value)}
              className="h-10 rounded-xl sm:col-span-3"
            />
            <Button
              type="submit"
              disabled={adding}
              className="h-10 rounded-xl bg-brand-solid hover:bg-brand-solid-hover"
            >
              {adding ? "Adding..." : "Add"}
            </Button>
          </form>
        </Card>
      )}

      {error && (
        <p className="mb-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {importResult && (
        <Card className="mb-4 rounded-xl border border-ink-200 p-4 text-sm">
          <p className="font-medium text-ink-700">
            Import finished: {importResult.updated.length} updated,{" "}
            {importResult.notFound.length} not found,{" "}
            {importResult.invalid.length} invalid row(s).
          </p>
          {importResult.notFound.length > 0 && (
            <p className="mt-1 text-ink-500">
              Not found: {importResult.notFound.join(", ")}
            </p>
          )}
        </Card>
      )}

      {loading ? (
        <SpinnerBlock />
      ) : filtered.length === 0 ? (
        <p className="text-ink-400">No raw materials yet.</p>
      ) : (
        <Card className="overflow-hidden rounded-2xl border border-ink-200 p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-ink-50 text-left text-ink-500">
                <tr>
                  <th className="px-4 py-3">Material</th>
                  <th className="px-4 py-3">Unit</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">
                    Low stock at
                    <span className="ml-1 font-normal text-ink-400">
                      (blank = {DEFAULT_LOW_STOCK_THRESHOLD})
                    </span>
                  </th>
                  <th className="px-4 py-3">Supplier</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((material) => (
                  <tr key={material.id} className="border-t border-ink-100">
                    <td className="px-4 py-3 align-middle font-medium text-ink-800">
                      {material.name}
                      {material.sku && (
                        <span className="block text-xs font-normal text-ink-400">
                          {material.sku}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 align-middle text-ink-500">
                      {material.unit}
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <Input
                        key={`${material.id}-${material.stock}`}
                        type="number"
                        min={0}
                        defaultValue={material.stock}
                        onBlur={(e) =>
                          handleStockChange(material, Number(e.target.value))
                        }
                        className="h-9 w-24 rounded-lg"
                      />
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <Input
                        key={`${material.id}-threshold-${material.lowStockThreshold ?? "default"}`}
                        type="number"
                        min={0}
                        placeholder={String(DEFAULT_LOW_STOCK_THRESHOLD)}
                        defaultValue={material.lowStockThreshold ?? ""}
                        onBlur={(e) => handleThresholdChange(material, e.target.value)}
                        className="h-9 w-24 rounded-lg"
                      />
                    </td>
                    <td className="px-4 py-3 align-middle text-ink-500">
                      {material.supplier || "—"}
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <LowStockBadge
                        stock={material.stock}
                        lowStockThreshold={material.lowStockThreshold}
                      />
                    </td>
                    <td className="px-4 py-3 align-middle text-right">
                      <Tooltip content="Delete this material">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(material)}
                          className="rounded-lg text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </Tooltip>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
