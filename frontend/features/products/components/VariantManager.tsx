"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ApiError } from "@/lib/api";
import { addVariant, deleteVariant, updateVariant } from "../api/products.api";
import { ProductVariant, UnitType } from "../types/product.types";
import { formatVariantLabel } from "../utils/format";
import LowStockBadge from "./LowStockBadge";

const UNIT_OPTIONS: UnitType[] = ["KG", "GRAM", "LITRE", "ML", "PIECE"];

type DiscountMode = "none" | "percent" | "amount";

const discountModeOf = (variant: Pick<ProductVariant, "discountPercent" | "discountAmount">): DiscountMode => {
  if (variant.discountPercent) return "percent";
  if (variant.discountAmount) return "amount";
  return "none";
};

interface VariantManagerProps {
  productId: string;
  variants: ProductVariant[];
  onChange: (variants: ProductVariant[]) => void;
}

export default function VariantManager({
  productId,
  variants,
  onChange,
}: VariantManagerProps) {
  const [error, setError] = useState<string | null>(null);
  // Which discount mode each existing variant's dropdown is showing — seeded
  // from the variant's current data, but tracked locally so switching modes
  // swaps the visible input before the value is actually saved on blur.
  const [discountModes, setDiscountModes] = useState<Record<string, DiscountMode>>({});
  const [newRow, setNewRow] = useState({
    unit: "KG" as UnitType,
    value: "",
    sku: "",
    price: "",
    discountMode: "none" as DiscountMode,
    discountValue: "",
    stock: "",
  });

  const handleFieldUpdate = async (
    variant: ProductVariant,
    patch: Partial<{
      price: number;
      discountPercent: number | null;
      discountAmount: number | null;
      stock: number;
      isActive: boolean;
    }>
  ) => {
    setError(null);
    try {
      const res = await updateVariant(productId, variant.id, patch);
      onChange(
        variants.map((v) => (v.id === variant.id ? { ...v, ...res.data.variant } : v))
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update variant");
    }
  };

  const handleDelete = async (variantId: string) => {
    setError(null);
    try {
      await deleteVariant(productId, variantId);
      onChange(variants.filter((v) => v.id !== variantId));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete variant");
    }
  };

  const handleAdd = async () => {
    setError(null);
    try {
      const discountValue = newRow.discountValue ? Number(newRow.discountValue) : null;
      const res = await addVariant(productId, {
        unit: newRow.unit,
        value: Number(newRow.value),
        sku: newRow.sku,
        price: Number(newRow.price),
        discountPercent: newRow.discountMode === "percent" ? discountValue : null,
        discountAmount: newRow.discountMode === "amount" ? discountValue : null,
        stock: Number(newRow.stock),
      });
      onChange([...variants, res.data.variant]);
      setNewRow({
        unit: "KG",
        value: "",
        sku: "",
        price: "",
        discountMode: "none",
        discountValue: "",
        stock: "",
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not add variant");
    }
  };

  return (
    <div className="space-y-3">
      {error && (
        <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="space-y-2">
        {variants.map((variant) => (
          <div
            key={variant.id}
            className="grid grid-cols-2 items-center gap-2 rounded-xl border border-ink-200 p-3 sm:grid-cols-7"
          >
            <span className="text-sm font-medium text-ink-600">
              {formatVariantLabel(variant.unit, variant.value)}
            </span>
            <span className="text-xs text-ink-400">{variant.sku}</span>
            <Input
              key={`${variant.id}-price-${variant.price}`}
              type="number"
              step="0.01"
              defaultValue={variant.price}
              onBlur={(e) =>
                e.target.value !== variant.price &&
                handleFieldUpdate(variant, { price: Number(e.target.value) })
              }
              className="h-9 rounded-lg"
            />
            {(() => {
              const mode = discountModes[variant.id] ?? discountModeOf(variant);
              const currentValue =
                mode === "percent"
                  ? (variant.discountPercent ?? "")
                  : mode === "amount"
                    ? (variant.discountAmount ?? "")
                    : "";

              return (
                <div className="flex items-center gap-1">
                  <select
                    value={mode}
                    onChange={(e) => {
                      const nextMode = e.target.value as DiscountMode;
                      setDiscountModes((m) => ({ ...m, [variant.id]: nextMode }));
                      if (nextMode === "none") {
                        handleFieldUpdate(variant, { discountPercent: null, discountAmount: null });
                      }
                    }}
                    className="h-9 rounded-lg border border-input bg-transparent px-1 text-xs"
                  >
                    <option value="none">No discount</option>
                    <option value="percent">%</option>
                    <option value="amount">₹ off</option>
                  </select>
                  {mode !== "none" && (
                    <Input
                      key={`${variant.id}-discount-${mode}-${currentValue}`}
                      type="number"
                      min={0}
                      max={mode === "percent" ? 100 : undefined}
                      placeholder={mode === "percent" ? "%" : "₹"}
                      defaultValue={currentValue}
                      onBlur={(e) => {
                        const next = e.target.value === "" ? null : Number(e.target.value);
                        if (mode === "percent" && next !== (variant.discountPercent ?? null)) {
                          handleFieldUpdate(variant, { discountPercent: next, discountAmount: null });
                        } else if (mode === "amount" && next !== (variant.discountAmount ? Number(variant.discountAmount) : null)) {
                          handleFieldUpdate(variant, { discountAmount: next, discountPercent: null });
                        }
                      }}
                      className="h-9 w-20 rounded-lg"
                    />
                  )}
                </div>
              );
            })()}
            <div className="flex items-center gap-2">
              <Input
                key={`${variant.id}-stock-${variant.stock}`}
                type="number"
                defaultValue={variant.stock}
                onBlur={(e) =>
                  Number(e.target.value) !== variant.stock &&
                  handleFieldUpdate(variant, { stock: Number(e.target.value) })
                }
                className="h-9 rounded-lg"
              />
              <LowStockBadge
                stock={variant.stock}
                lowStockThreshold={variant.lowStockThreshold}
              />
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                checked={variant.isActive}
                onCheckedChange={(checked) =>
                  handleFieldUpdate(variant, { isActive: Boolean(checked) })
                }
              />
              <span className="text-xs text-ink-500">Active</span>
            </div>
            <button
              onClick={() => handleDelete(variant.id)}
              className="justify-self-end text-ink-400 hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-xl border border-dashed border-ink-300 p-3 sm:grid-cols-7">
        <select
          value={newRow.unit}
          onChange={(e) => setNewRow((r) => ({ ...r, unit: e.target.value as UnitType }))}
          className="h-9 rounded-lg border border-input bg-transparent px-2 text-sm"
        >
          {UNIT_OPTIONS.map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </select>
        <Input
          placeholder="Value"
          type="number"
          value={newRow.value}
          onChange={(e) => setNewRow((r) => ({ ...r, value: e.target.value }))}
          className="h-9 rounded-lg"
        />
        <Input
          placeholder="SKU"
          value={newRow.sku}
          onChange={(e) => setNewRow((r) => ({ ...r, sku: e.target.value }))}
          className="h-9 rounded-lg"
        />
        <Input
          placeholder="Price"
          type="number"
          step="0.01"
          value={newRow.price}
          onChange={(e) => setNewRow((r) => ({ ...r, price: e.target.value }))}
          className="h-9 rounded-lg"
        />
        <div className="flex items-center gap-1">
          <select
            value={newRow.discountMode}
            onChange={(e) =>
              setNewRow((r) => ({
                ...r,
                discountMode: e.target.value as DiscountMode,
                discountValue: e.target.value === "none" ? "" : r.discountValue,
              }))
            }
            className="h-9 rounded-lg border border-input bg-transparent px-1 text-xs"
          >
            <option value="none">No discount</option>
            <option value="percent">%</option>
            <option value="amount">₹ off</option>
          </select>
          {newRow.discountMode !== "none" && (
            <Input
              type="number"
              min={0}
              max={newRow.discountMode === "percent" ? 100 : undefined}
              placeholder={newRow.discountMode === "percent" ? "%" : "₹"}
              value={newRow.discountValue}
              onChange={(e) => setNewRow((r) => ({ ...r, discountValue: e.target.value }))}
              className="h-9 w-20 rounded-lg"
            />
          )}
        </div>
        <Input
          placeholder="Stock"
          type="number"
          value={newRow.stock}
          onChange={(e) => setNewRow((r) => ({ ...r, stock: e.target.value }))}
          className="h-9 rounded-lg"
        />
        <Button type="button" size="sm" onClick={handleAdd} className="rounded-lg">
          <Plus className="mr-1 h-4 w-4" /> Add
        </Button>
      </div>
    </div>
  );
}
