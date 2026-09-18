"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, PackagePlus, Search, Upload } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Tooltip from "@/components/ui/tooltip";
import { ApiError } from "@/lib/api";
import {
  INVENTORY_EXPORT_URL,
  ImportInventoryResult,
  importInventoryCsv,
  listInventory,
  updateVariant,
} from "../api/products.api";
import { InventoryVariant } from "../types/product.types";
import { formatVariantLabel } from "../utils/format";
import { DEFAULT_LOW_STOCK_THRESHOLD } from "../constants";
import LowStockBadge from "./LowStockBadge";
import RecordBatchModal from "./RecordBatchModal";
import { SpinnerBlock } from "@/components/ui/spinner";

export default function InventoryManager() {
  const [variants, setVariants] = useState<InventoryVariant[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportInventoryResult | null>(null);
  const [recordingBatchFor, setRecordingBatchFor] = useState<InventoryVariant | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const refresh = () => {
    listInventory()
      .then((res) => setVariants(res.data.variants))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Failed to load inventory")
      )
      .finally(() => setLoading(false));
  };

  useEffect(refresh, []);

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setImportResult(null);
    setImporting(true);

    try {
      const res = await importInventoryCsv(file);
      setImportResult(res.data);
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Import failed");
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleStockChange = async (variant: InventoryVariant, newStock: number) => {
    if (newStock === variant.stock) return;

    setError(null);
    try {
      await updateVariant(variant.productId, variant.id, { stock: newStock });
      setVariants((prev) =>
        prev.map((v) => (v.id === variant.id ? { ...v, stock: newStock } : v))
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update stock");
    }
  };

  const handleThresholdChange = async (
    variant: InventoryVariant,
    raw: string
  ) => {
    // Blank clears the override so the variant falls back to the default.
    const next = raw.trim() === "" ? null : Number(raw);

    if (next !== null && (!Number.isInteger(next) || next < 0)) {
      setError("Low-stock level must be a whole number of 0 or more");
      return;
    }
    if (next === variant.lowStockThreshold) return;

    setError(null);
    try {
      await updateVariant(variant.productId, variant.id, {
        lowStockThreshold: next,
      });
      setVariants((prev) =>
        prev.map((v) =>
          v.id === variant.id ? { ...v, lowStockThreshold: next } : v
        )
      );
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not update low-stock level"
      );
    }
  };

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return variants;
    return variants.filter(
      (v) =>
        v.product.name.toLowerCase().includes(term) ||
        v.sku.toLowerCase().includes(term)
    );
  }, [variants, search]);

  return (
    <div>
      <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-bold text-brand">Production Stock</h2>
        <div className="relative sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <Input
            placeholder="Search by product or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 rounded-xl pl-9"
          />
        </div>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
        <div className="flex flex-wrap items-center gap-3">
          <Tooltip content="Download the full stock list as a CSV file">
            <a href={INVENTORY_EXPORT_URL}>
              <Button type="button" variant="outline" className="rounded-xl">
                <Download className="mr-2 h-4 w-4" /> Export CSV
              </Button>
            </a>
          </Tooltip>
          <Tooltip content="Update stock and prices in bulk from a CSV file">
            <Button
              type="button"
              variant="outline"
              disabled={importing}
              onClick={() => fileInputRef.current?.click()}
              className="rounded-xl"
            >
              <Upload className="mr-2 h-4 w-4" />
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
        <p className="text-xs text-ink-400">
          CSV needs a &quot;sku&quot; column, plus &quot;stock&quot; and/or &quot;price&quot; to update.
        </p>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {importResult && (
        <Card className="mb-4 rounded-xl border border-ink-200 p-4 text-sm">
          <p className="font-medium text-ink-700">
            Import finished: {importResult.updated.length} updated,{" "}
            {importResult.notFound.length} SKU(s) not found,{" "}
            {importResult.invalid.length} invalid row(s).
          </p>
          {importResult.notFound.length > 0 && (
            <p className="mt-1 text-ink-500">
              Not found: {importResult.notFound.join(", ")}
            </p>
          )}
          {importResult.invalid.length > 0 && (
            <ul className="mt-1 list-inside list-disc text-ink-500">
              {importResult.invalid.map((row, i) => (
                <li key={i}>
                  {row.sku}: {row.reason}
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {loading ? (
        <SpinnerBlock />
      ) : filtered.length === 0 ? (
        <p className="text-ink-400">No variants found.</p>
      ) : (
        <Card className="overflow-hidden rounded-2xl border border-ink-200 p-0">
          <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-ink-50 text-left text-ink-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Size</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">
                  Low stock at
                  <span className="ml-1 font-normal text-ink-400">
                    (blank = {DEFAULT_LOW_STOCK_THRESHOLD})
                  </span>
                </th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((variant) => (
                <tr key={variant.id} className="border-t border-ink-100">
                  <td className="px-4 py-3 align-middle font-medium text-ink-800">
                    {variant.product.name}
                  </td>
                  <td className="px-4 py-3 align-middle text-ink-500">
                    {formatVariantLabel(variant.unit, variant.value)}
                  </td>
                  <td className="px-4 py-3 align-middle text-ink-400">
                    {variant.sku}
                  </td>
                  <td className="px-4 py-3 align-middle">
                    <Input
                      key={`${variant.id}-${variant.stock}`}
                      type="number"
                      min={0}
                      defaultValue={variant.stock}
                      onBlur={(e) =>
                        handleStockChange(variant, Number(e.target.value))
                      }
                      className="h-9 w-24 rounded-lg"
                    />
                  </td>
                  <td className="px-4 py-3 align-middle">
                    <Input
                      key={`${variant.id}-threshold-${variant.lowStockThreshold ?? "default"}`}
                      type="number"
                      min={0}
                      placeholder={String(DEFAULT_LOW_STOCK_THRESHOLD)}
                      defaultValue={variant.lowStockThreshold ?? ""}
                      onBlur={(e) => handleThresholdChange(variant, e.target.value)}
                      className="h-9 w-24 rounded-lg"
                    />
                  </td>
                  <td className="px-4 py-3 align-middle">
                    <LowStockBadge
                      stock={variant.stock}
                      lowStockThreshold={variant.lowStockThreshold}
                    />
                  </td>
                  <td className="px-4 py-3 align-middle text-right">
                    <Tooltip content="Add new stock and record its batch number, dates and manager">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setRecordingBatchFor(variant)}
                        className="rounded-lg"
                      >
                        <PackagePlus /> Record batch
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

      {recordingBatchFor && (
        <RecordBatchModal
          variant={recordingBatchFor}
          onClose={() => setRecordingBatchFor(null)}
          onSaved={(updated) => {
            setVariants((prev) =>
              prev.map((v) => (v.id === updated.id ? { ...v, stock: updated.stock } : v))
            );
            setRecordingBatchFor(null);
          }}
        />
      )}
    </div>
  );
}
