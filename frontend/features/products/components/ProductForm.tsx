"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { createProduct, updateProduct } from "../api/products.api";
import { Category, Product, UnitType } from "../types/product.types";

const UNIT_OPTIONS: UnitType[] = ["KG", "GRAM", "LITRE", "ML", "PIECE"];

interface VariantRow {
  unit: UnitType;
  value: string;
  sku: string;
  price: string;
  stock: string;
}

const emptyVariant = (): VariantRow => ({
  unit: "KG",
  value: "",
  sku: "",
  price: "",
  stock: "0",
});

interface ProductFormProps {
  mode: "create" | "edit";
  product?: Product;
  categories: Category[];
  onSaved: (product: Product) => void;
  onCancel: () => void;
  /** HTML id for the <form>, so an external button can submit it via `form={id}`. */
  formId?: string;
  /** Hides the form's own Save/Cancel row — used when the caller renders its
   *  own action buttons elsewhere (e.g. pinned to the bottom of the page). */
  hideActions?: boolean;
  onSubmittingChange?: (submitting: boolean) => void;
}

export default function ProductForm({
  mode,
  product,
  categories,
  onSaved,
  onCancel,
  formId,
  hideActions = false,
  onSubmittingChange,
}: ProductFormProps) {
  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [descriptionHi, setDescriptionHi] = useState(product?.descriptionHi ?? "");
  const [descriptionMr, setDescriptionMr] = useState(product?.descriptionMr ?? "");
  const [datasheetUrl, setDatasheetUrl] = useState(product?.datasheetUrl ?? "");
  const [hsnCode, setHsnCode] = useState(product?.hsnCode ?? "");
  const [categoryId, setCategoryId] = useState(
    product?.categoryId ?? categories[0]?.id ?? ""
  );
  const [status, setStatus] = useState(product?.status ?? "DRAFT");
  const [variants, setVariants] = useState<VariantRow[]>([emptyVariant()]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const updateVariantRow = (index: number, patch: Partial<VariantRow>) => {
    setVariants((rows) =>
      rows.map((row, i) => (i === index ? { ...row, ...patch } : row))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!categoryId) {
      setError("Please select a category");
      return;
    }

    setSubmitting(true);
    onSubmittingChange?.(true);

    try {
      if (mode === "create") {
        const res = await createProduct({
          name,
          description: description || undefined,
          descriptionHi: descriptionHi || undefined,
          descriptionMr: descriptionMr || undefined,
          datasheetUrl: datasheetUrl || undefined,
          hsnCode: hsnCode || undefined,
          categoryId,
          status,
          variants: variants.map((v) => ({
            unit: v.unit,
            value: Number(v.value),
            sku: v.sku,
            price: Number(v.price),
            stock: Number(v.stock),
          })),
        });
        onSaved(res.data.product);
      } else if (product) {
        const res = await updateProduct(product.id, {
          name,
          description: description || undefined,
          // Sent as "" rather than undefined so clearing the box clears the
          // stored translation instead of leaving the old text behind.
          descriptionHi,
          descriptionMr,
          datasheetUrl,
          hsnCode,
          categoryId,
          status,
        });
        onSaved(res.data.product);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
      onSubmittingChange?.(false);
    }
  };

  return (
    <form id={formId} onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Product Name</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="h-11 rounded-xl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <select
            id="category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="h-11 w-full rounded-xl border border-input bg-transparent px-3 text-sm"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description — English</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="rounded-xl"
        />
      </div>

      {/* Translations sit right under the English original, so whoever writes
          the copy can see what they are translating without scrolling. Blank
          is fine — the storefront falls back to English and marks it. */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="descriptionHi">Description — हिंदी (optional)</Label>
          <Textarea
            id="descriptionHi"
            value={descriptionHi}
            onChange={(e) => setDescriptionHi(e.target.value)}
            rows={3}
            lang="hi"
            className="rounded-xl"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="descriptionMr">Description — मराठी (optional)</Label>
          <Textarea
            id="descriptionMr"
            value={descriptionMr}
            onChange={(e) => setDescriptionMr(e.target.value)}
            rows={3}
            lang="mr"
            className="rounded-xl"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="datasheetUrl">Technical Data Sheet URL (optional)</Label>
        <Input
          id="datasheetUrl"
          type="url"
          value={datasheetUrl}
          onChange={(e) => setDatasheetUrl(e.target.value)}
          placeholder="https://..."
          className="h-11 rounded-xl"
        />
        <p className="text-xs text-ink-400">
          Link to a hosted PDF (data sheet or lab test report). Shows a download
          button on the product page once set.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="hsnCode">HSN/SAC Code (optional)</Label>
        <Input
          id="hsnCode"
          value={hsnCode}
          onChange={(e) => setHsnCode(e.target.value)}
          placeholder="e.g. 3506"
          className="h-11 rounded-xl"
        />
        <p className="text-xs text-ink-400">
          4 to 8 digits. Printed on the invoice and used to group its tax
          summary. Captured onto each order at checkout, so changing it later
          won&apos;t alter past invoices.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="status">Status</Label>
        <select
          id="status"
          value={status}
          onChange={(e) =>
            setStatus(e.target.value as "DRAFT" | "ACTIVE" | "ARCHIVED")
          }
          className="h-11 w-full max-w-xs rounded-xl border border-input bg-transparent px-3 text-sm"
        >
          <option value="DRAFT">Draft (hidden from customers)</option>
          <option value="ACTIVE">Active (visible to customers)</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>

      {mode === "create" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Variants (sizes)</Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setVariants((rows) => [...rows, emptyVariant()])}
            >
              <Plus className="mr-1 h-4 w-4" /> Add size
            </Button>
          </div>

          {variants.map((row, index) => (
            <div
              key={index}
              className="grid grid-cols-2 gap-2 rounded-xl border border-ink-200 p-3 sm:grid-cols-5"
            >
              <select
                value={row.unit}
                onChange={(e) =>
                  updateVariantRow(index, { unit: e.target.value as UnitType })
                }
                className="h-10 rounded-lg border border-input bg-transparent px-2 text-sm"
              >
                {UNIT_OPTIONS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
              <Input
                placeholder="Value (e.g. 20)"
                type="number"
                value={row.value}
                onChange={(e) => updateVariantRow(index, { value: e.target.value })}
                required
                className="h-10 rounded-lg"
              />
              <Input
                placeholder="SKU"
                value={row.sku}
                onChange={(e) => updateVariantRow(index, { sku: e.target.value })}
                required
                className="h-10 rounded-lg"
              />
              <Input
                placeholder="Price"
                type="number"
                step="0.01"
                value={row.price}
                onChange={(e) => updateVariantRow(index, { price: e.target.value })}
                required
                className="h-10 rounded-lg"
              />
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Stock"
                  type="number"
                  value={row.stock}
                  onChange={(e) => updateVariantRow(index, { stock: e.target.value })}
                  className="h-10 rounded-lg"
                />
                {variants.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setVariants((rows) => rows.filter((_, i) => i !== index))
                    }
                    className="text-ink-400 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {!hideActions && (
        <div className="flex gap-3">
          <Button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-brand-solid hover:bg-brand-solid-hover"
          >
            {submitting ? "Saving..." : mode === "create" ? "Create Product" : "Save Changes"}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel} className="rounded-xl">
            Cancel
          </Button>
        </div>
      )}
    </form>
  );
}
