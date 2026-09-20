"use client";

import { ReactNode, useState } from "react";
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

export type DiscountMode = "none" | "percent" | "amount";

const discountModeOf = (variant: Pick<ProductVariant, "discountPercent" | "discountAmount">): DiscountMode => {
  if (variant.discountPercent) return "percent";
  if (variant.discountAmount) return "amount";
  return "none";
};

export const SELECT_CLASS =
  "h-9 w-full rounded-lg border border-input bg-transparent px-2 text-sm";

/** A labelled cell, so every input says what it is instead of relying on
 *  its position in a row. */
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-xs font-medium text-ink-500">{label}</span>
      {children}
    </div>
  );
}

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
    <div className="space-y-4">
      {error && (
        <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="space-y-3">
        {variants.map((variant) => {
          const mode = discountModes[variant.id] ?? discountModeOf(variant);
          const currentValue =
            mode === "percent"
              ? (variant.discountPercent ?? "")
              : mode === "amount"
                ? (variant.discountAmount ?? "")
                : "";

          return (
            <div
              key={variant.id}
              className="space-y-3 rounded-xl border border-ink-200 p-4"
            >
              {/* Which variant this is, and the delete action */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <span className="text-base font-semibold text-ink-800">
                    {formatVariantLabel(variant.unit, variant.value)}
                  </span>
                  <span className="text-xs text-ink-400">SKU: {variant.sku}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(variant.id)}
                  aria-label="Delete variant"
                  className="flex items-center gap-1.5 rounded-lg border border-ink-200 px-2.5 py-1.5 text-xs font-medium text-ink-600 hover:border-destructive hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>

              {/* MRP → discount type → discount value → stock → active */}
              <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-3 lg:grid-cols-5">
                <Field label="MRP (₹)">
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
                </Field>

                <Field label="Discount type">
                  <select
                    value={mode}
                    onChange={(e) => {
                      const nextMode = e.target.value as DiscountMode;
                      setDiscountModes((m) => ({ ...m, [variant.id]: nextMode }));
                      if (nextMode === "none") {
                        handleFieldUpdate(variant, { discountPercent: null, discountAmount: null });
                      }
                    }}
                    className={SELECT_CLASS}
                  >
                    <option value="none">No discount</option>
                    <option value="percent">Percent (%)</option>
                    <option value="amount">Amount (₹ off)</option>
                  </select>
                </Field>

                <Field
                  label={
                    mode === "percent"
                      ? "Discount (%)"
                      : mode === "amount"
                        ? "Discount (₹)"
                        : "Discount value"
                  }
                >
                  <Input
                    key={`${variant.id}-discount-${mode}-${currentValue}`}
                    type="number"
                    min={0}
                    max={mode === "percent" ? 100 : undefined}
                    disabled={mode === "none"}
                    placeholder={mode === "none" ? "—" : mode === "percent" ? "e.g. 10" : "e.g. 500"}
                    defaultValue={currentValue}
                    onBlur={(e) => {
                      const next = e.target.value === "" ? null : Number(e.target.value);
                      if (mode === "percent" && next !== (variant.discountPercent ?? null)) {
                        handleFieldUpdate(variant, { discountPercent: next, discountAmount: null });
                      } else if (mode === "amount" && next !== (variant.discountAmount ? Number(variant.discountAmount) : null)) {
                        handleFieldUpdate(variant, { discountAmount: next, discountPercent: null });
                      }
                    }}
                    className="h-9 rounded-lg"
                  />
                </Field>

                <Field label="Stock">
                  <div className="flex items-center gap-2">
                    <Input
                      key={`${variant.id}-stock-${variant.stock}`}
                      type="number"
                      defaultValue={variant.stock}
                      onBlur={(e) =>
                        Number(e.target.value) !== variant.stock &&
                        handleFieldUpdate(variant, { stock: Number(e.target.value) })
                      }
                      className="h-9 min-w-0 rounded-lg"
                    />
                    <LowStockBadge
                      stock={variant.stock}
                      lowStockThreshold={variant.lowStockThreshold}
                    />
                  </div>
                </Field>

                <Field label="Status">
                  <label className="flex h-9 cursor-pointer items-center gap-2 text-sm text-ink-700">
                    <Checkbox
                      checked={variant.isActive}
                      onCheckedChange={(checked) =>
                        handleFieldUpdate(variant, { isActive: Boolean(checked) })
                      }
                    />
                    Active
                  </label>
                </Field>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add a new size */}
      <div className="space-y-3 rounded-xl border border-dashed border-ink-300 p-4">
        <p className="text-sm font-semibold text-ink-700">Add a new size</p>

        <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-4">
          <Field label="Unit">
            <select
              value={newRow.unit}
              onChange={(e) => setNewRow((r) => ({ ...r, unit: e.target.value as UnitType }))}
              className={SELECT_CLASS}
            >
              {UNIT_OPTIONS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Value">
            <Input
              placeholder="e.g. 20"
              type="number"
              value={newRow.value}
              onChange={(e) => setNewRow((r) => ({ ...r, value: e.target.value }))}
              className="h-9 rounded-lg"
            />
          </Field>

          <Field label="SKU">
            <Input
              placeholder="e.g. JKGB-20KG"
              value={newRow.sku}
              onChange={(e) => setNewRow((r) => ({ ...r, sku: e.target.value }))}
              className="h-9 rounded-lg"
            />
          </Field>

          <Field label="MRP (₹)">
            <Input
              placeholder="e.g. 5000"
              type="number"
              step="0.01"
              value={newRow.price}
              onChange={(e) => setNewRow((r) => ({ ...r, price: e.target.value }))}
              className="h-9 rounded-lg"
            />
          </Field>

          <Field label="Discount type">
            <select
              value={newRow.discountMode}
              onChange={(e) =>
                setNewRow((r) => ({
                  ...r,
                  discountMode: e.target.value as DiscountMode,
                  discountValue: e.target.value === "none" ? "" : r.discountValue,
                }))
              }
              className={SELECT_CLASS}
            >
              <option value="none">No discount</option>
              <option value="percent">Percent (%)</option>
              <option value="amount">Amount (₹ off)</option>
            </select>
          </Field>

          <Field
            label={
              newRow.discountMode === "percent"
                ? "Discount (%)"
                : newRow.discountMode === "amount"
                  ? "Discount (₹)"
                  : "Discount value"
            }
          >
            <Input
              type="number"
              min={0}
              max={newRow.discountMode === "percent" ? 100 : undefined}
              disabled={newRow.discountMode === "none"}
              placeholder={
                newRow.discountMode === "none"
                  ? "—"
                  : newRow.discountMode === "percent"
                    ? "e.g. 10"
                    : "e.g. 500"
              }
              value={newRow.discountValue}
              onChange={(e) => setNewRow((r) => ({ ...r, discountValue: e.target.value }))}
              className="h-9 rounded-lg"
            />
          </Field>

          <Field label="Stock">
            <Input
              placeholder="e.g. 100"
              type="number"
              value={newRow.stock}
              onChange={(e) => setNewRow((r) => ({ ...r, stock: e.target.value }))}
              className="h-9 rounded-lg"
            />
          </Field>

          <Button type="button" onClick={handleAdd} className="h-9 rounded-lg">
            <Plus className="mr-1 h-4 w-4" /> Add
          </Button>
        </div>
      </div>
    </div>
  );
}
