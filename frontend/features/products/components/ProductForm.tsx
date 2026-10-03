"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import {
  createProduct,
  updateProduct,
  uploadProductImage,
  uploadProductVideo,
} from "../api/products.api";
import {
  Category,
  Product,
  ProductImage,
  ProductVideo,
  UnitType,
} from "../types/product.types";
import NewProductMedia from "./NewProductMedia";
import { DiscountMode, Field, SELECT_CLASS } from "./VariantManager";

const UNIT_OPTIONS: UnitType[] = ["KG", "GRAM", "LITRE", "ML", "PIECE"];

interface VariantRow {
  unit: UnitType;
  value: string;
  sku: string;
  price: string;
  discountMode: DiscountMode;
  discountValue: string;
  stock: string;
}

const emptyVariant = (): VariantRow => ({
  unit: "KG",
  value: "",
  sku: "",
  price: "",
  discountMode: "none",
  discountValue: "",
  stock: "0",
});

interface ProductFormProps {
  mode: "create" | "edit";
  product?: Product;
  categories: Category[];
  /** `notice` is set when the product was created but some of the photos or
   *  videos chosen with it failed to upload, so the caller can say so. */
  onSaved: (product: Product, notice?: string) => void;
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
  const [enquiryOnly, setEnquiryOnly] = useState(product?.enquiryOnly ?? false);
  // Kept as text so the box can be empty (= not in Most Loved).
  const [featuredRank, setFeaturedRank] = useState(
    product?.featuredRank != null ? String(product.featuredRank) : ""
  );
  const [variants, setVariants] = useState<VariantRow[]>([emptyVariant()]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // Photos and videos chosen while creating; uploaded once the product exists.
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [videoFiles, setVideoFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState<string | null>(null);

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

    const rankText = featuredRank.trim();
    const rank = rankText === "" ? null : Number(rankText);
    if (rank !== null && (!Number.isInteger(rank) || rank < 0 || rank > 9999)) {
      setError("Most Loved position must be a whole number from 0 to 9999");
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
          featuredRank: rank ?? undefined,
          enquiryOnly,
          variants: variants.map((v) => {
            const discount = v.discountValue ? Number(v.discountValue) : null;
            return {
              unit: v.unit,
              value: Number(v.value),
              sku: v.sku,
              price: Number(v.price),
              discountPercent: v.discountMode === "percent" ? discount : null,
              discountAmount: v.discountMode === "amount" ? discount : null,
              stock: Number(v.stock),
            };
          }),
        });
        const created = res.data.product;

        // The product now exists, so it can own media. Uploaded one at a
        // time and in the order chosen (the first photo becomes the main
        // one). A failed file doesn't undo the product — it is reported, and
        // the edit page that opens next lets the rest be added.
        const images: ProductImage[] = [];
        const videos: ProductVideo[] = [];
        const failures: string[] = [];
        const reason = (err: unknown) =>
          err instanceof ApiError ? err.message : "upload failed";

        for (const [i, file] of photoFiles.entries()) {
          setProgress(`Uploading photo ${i + 1} of ${photoFiles.length}…`);
          try {
            const up = await uploadProductImage(created.id, file);
            images.push(up.data.image);
          } catch (err) {
            failures.push(`${file.name} (${reason(err)})`);
          }
        }

        for (const [i, file] of videoFiles.entries()) {
          setProgress(
            `Uploading video ${i + 1} of ${videoFiles.length}… this can take a while`
          );
          try {
            const up = await uploadProductVideo(created.id, file);
            videos.push(up.data.video);
          } catch (err) {
            failures.push(`${file.name} (${reason(err)})`);
          }
        }

        onSaved(
          {
            ...created,
            images: [...(created.images ?? []), ...images],
            videos: [...(created.videos ?? []), ...videos],
          },
          failures.length > 0
            ? `Product created, but ${failures.length} file(s) didn't upload: ${failures.join("; ")}. You can add them below.`
            : undefined
        );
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
          // null (not undefined) so emptying the box takes it out of Most Loved.
          featuredRank: rank,
          enquiryOnly,
        });
        onSaved(res.data.product);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
      setProgress(null);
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

      <div className="flex items-start gap-2.5 rounded-xl border border-ink-200 p-3.5">
        <input
          id="enquiryOnly"
          type="checkbox"
          checked={enquiryOnly}
          onChange={(e) => setEnquiryOnly(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-ink-300"
        />
        <label htmlFor="enquiryOnly" className="text-sm">
          <span className="font-medium text-ink-800">Price on request</span>
          <p className="mt-0.5 text-xs text-ink-400">
            Replaces &quot;Add to Cart&quot; with &quot;Request a Quote&quot; on the product
            page, and blocks checkout for this product even if a client sends
            it directly. Use this when there&apos;s no fixed rate yet, or the
            price depends on grade/quantity and has to be confirmed per order.
          </p>
        </label>
      </div>

      <div className="space-y-2">
        <Label htmlFor="featuredRank">Most Loved position (optional)</Label>
        <Input
          id="featuredRank"
          type="number"
          inputMode="numeric"
          min={0}
          max={9999}
          step={1}
          value={featuredRank}
          onChange={(e) => setFeaturedRank(e.target.value)}
          placeholder="e.g. 2"
          className="h-11 w-full max-w-xs rounded-xl"
        />
        <p className="text-xs text-ink-400">
          Shows this product in the Most Loved list on the Products page. Lower
          numbers come first (0 is the very top, then 1, 2, 3…). Leave it empty
          to keep the product out of Most Loved. The product must also be
          Active to appear. If two products share a number, the newer one is
          shown first.
        </p>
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
              className="space-y-3 rounded-xl border border-dashed border-ink-300 p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-ink-700">
                  {variants.length > 1 ? `Size ${index + 1}` : "Add a new size"}
                </p>
                {variants.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setVariants((rows) => rows.filter((_, i) => i !== index))
                    }
                    aria-label={`Remove size ${index + 1}`}
                    className="flex items-center gap-1.5 rounded-lg border border-ink-200 px-2.5 py-1.5 text-xs font-medium text-ink-600 hover:border-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-4">
                <Field label="Unit">
                  <select
                    value={row.unit}
                    onChange={(e) =>
                      updateVariantRow(index, { unit: e.target.value as UnitType })
                    }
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
                    value={row.value}
                    onChange={(e) => updateVariantRow(index, { value: e.target.value })}
                    required
                    className="h-9 rounded-lg"
                  />
                </Field>

                <Field label="SKU">
                  <Input
                    placeholder="e.g. JKGB-20KG"
                    value={row.sku}
                    onChange={(e) => updateVariantRow(index, { sku: e.target.value })}
                    required
                    className="h-9 rounded-lg"
                  />
                </Field>

                <Field label="MRP (₹)">
                  <Input
                    placeholder="e.g. 5000"
                    type="number"
                    step="0.01"
                    value={row.price}
                    onChange={(e) => updateVariantRow(index, { price: e.target.value })}
                    required
                    className="h-9 rounded-lg"
                  />
                </Field>

                <Field label="Discount type">
                  <select
                    value={row.discountMode}
                    onChange={(e) =>
                      updateVariantRow(index, {
                        discountMode: e.target.value as DiscountMode,
                        discountValue: e.target.value === "none" ? "" : row.discountValue,
                      })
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
                    row.discountMode === "percent"
                      ? "Discount (%)"
                      : row.discountMode === "amount"
                        ? "Discount (₹)"
                        : "Discount value"
                  }
                >
                  <Input
                    type="number"
                    min={0}
                    max={row.discountMode === "percent" ? 100 : undefined}
                    disabled={row.discountMode === "none"}
                    placeholder={
                      row.discountMode === "none"
                        ? "—"
                        : row.discountMode === "percent"
                          ? "e.g. 10"
                          : "e.g. 500"
                    }
                    value={row.discountValue}
                    onChange={(e) =>
                      updateVariantRow(index, { discountValue: e.target.value })
                    }
                    className="h-9 rounded-lg"
                  />
                </Field>

                <Field label="Stock">
                  <Input
                    placeholder="e.g. 100"
                    type="number"
                    value={row.stock}
                    onChange={(e) => updateVariantRow(index, { stock: e.target.value })}
                    className="h-9 rounded-lg"
                  />
                </Field>
              </div>
            </div>
          ))}
        </div>
      )}

      {mode === "create" && (
        <NewProductMedia
          photos={photoFiles}
          videos={videoFiles}
          onPhotosChange={setPhotoFiles}
          onVideosChange={setVideoFiles}
          disabled={submitting}
        />
      )}

      {!hideActions && (
        <div className="flex gap-3">
          <Button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-brand-solid hover:bg-brand-solid-hover"
          >
            {submitting
              ? (progress ?? "Saving...")
              : mode === "create"
                ? "Create Product"
                : "Save Changes"}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel} className="rounded-xl">
            Cancel
          </Button>
        </div>
      )}
    </form>
  );
}
