"use client";

import { useEffect, useState } from "react";
import { Percent, Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api";
import { listProducts } from "@/features/products/api/products.api";
import { Product } from "@/features/products/types/product.types";
import { formatPrice, formatVariantOption, getEffectivePrice } from "@/features/products/utils/format";
import { addCustomerDiscount, removeCustomerDiscount } from "../api/crm.api";
import { CustomerDiscount } from "../types/crm.types";

type DiscountMode = "percent" | "amount";

interface Props {
  customerId: string;
  /** Discounts only actually apply at checkout while this is true. */
  vipOverride: boolean | null;
  discounts: CustomerDiscount[];
  onChange: (discounts: CustomerDiscount[]) => void;
}

/**
 * Lets staff pin a special rate to one customer and one specific product
 * size — the mechanism behind "VIP pricing". Only ever takes effect while
 * that customer's VIP status (set just above, in VipStatusControl) is
 * explicitly on; left visible either way so an assignment made ahead of
 * marking someone VIP isn't lost.
 */
export default function CustomerProductDiscounts({ customerId, vipOverride, discounts, onChange }: Props) {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [pickedProduct, setPickedProduct] = useState<Product | null>(null);
  const [variantId, setVariantId] = useState("");
  const [mode, setMode] = useState<DiscountMode>("percent");
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    const term = search.trim();
    if (term.length < 2) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResults([]);
      return;
    }
    const timeout = setTimeout(() => {
      listProducts({ search: term, limit: 6 })
        .then((res) => setResults(res.items.filter((p) => !p.enquiryOnly)))
        .catch(() => setResults([]));
    }, 300);
    return () => clearTimeout(timeout);
  }, [search]);

  const pickProduct = (product: Product) => {
    setPickedProduct(product);
    setVariantId(product.variants.find((v) => !v.priceMax)?.id ?? "");
    setSearch("");
    setResults([]);
    setError(null);
  };

  const discountedVariantIds = new Set(discounts.map((d) => d.variant.id));
  const selectedVariant = pickedProduct?.variants.find((v) => v.id === variantId) ?? null;

  const handleAdd = async () => {
    const numericValue = parseFloat(value);
    if (!variantId || !Number.isFinite(numericValue) || numericValue <= 0) {
      setError("Pick a size and enter a discount value");
      return;
    }
    setBusy(true);
    setError(null);
    setJustSaved(false);
    try {
      const res = await addCustomerDiscount(customerId, {
        variantId,
        discountPercent: mode === "percent" ? numericValue : null,
        discountAmount: mode === "amount" ? numericValue : null,
      });
      onChange(res.data.discounts);
      setPickedProduct(null);
      setVariantId("");
      setValue("");
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 3000);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not add discount");
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async (discountId: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await removeCustomerDiscount(customerId, discountId);
      onChange(res.data.discounts);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not remove discount");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mb-4 rounded-lg border border-ink-200 bg-surface p-3" onClick={(e) => e.stopPropagation()}>
      <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-ink-400">
        <Percent className="h-3.5 w-3.5" /> VIP product pricing
      </p>

      {vipOverride !== true && (
        <p className="mt-1.5 text-xs text-amber-600">
          Not applied yet — this customer isn&apos;t marked VIP above, so any discount here stays dormant.
        </p>
      )}

      {discounts.length === 0 ? (
        <p className="mt-2 text-sm text-ink-400">No special pricing set for this customer.</p>
      ) : (
        <ul className="mt-2 space-y-1.5">
          {discounts.map((d) => {
            const effective = getEffectivePrice(d.variant.price, d.discountPercent, d.discountAmount);
            return (
              <li
                key={d.id}
                className="flex items-center justify-between gap-2 rounded-lg bg-ink-50 px-3 py-1.5 text-sm"
              >
                <span className="text-ink-700">
                  {d.variant.product.name}{" "}
                  <span className="text-ink-400">· {formatVariantOption(d.variant)}</span>
                </span>
                <span className="flex items-center gap-3">
                  <span className="text-ink-600">
                    <span className="text-ink-400 line-through">{formatPrice(d.variant.price)}</span>{" "}
                    {formatPrice(effective)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemove(d.id)}
                    disabled={busy}
                    aria-label={`Remove discount on ${d.variant.product.name}`}
                    className="text-ink-400 hover:text-destructive"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-3 flex flex-wrap items-end gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <Input
            value={pickedProduct ? pickedProduct.name : search}
            onChange={(e) => {
              setPickedProduct(null);
              setSearch(e.target.value);
            }}
            onBlur={() => setTimeout(() => setResults([]), 150)}
            placeholder="Search a product to discount..."
            className="pl-9"
          />
          {results.length > 0 && (
            <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-ink-200 bg-surface shadow-lg">
              {results.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pickProduct(p);
                  }}
                  className="block w-full px-3 py-2 text-left text-sm text-ink-800 hover:bg-ink-50"
                >
                  {p.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {pickedProduct && (
          <>
            <select
              value={variantId}
              onChange={(e) => setVariantId(e.target.value)}
              className="h-10 rounded-lg border border-ink-200 px-2 text-sm"
            >
              {pickedProduct.variants
                .filter((v) => !v.priceMax)
                .map((v) => (
                  <option key={v.id} value={v.id} disabled={discountedVariantIds.has(v.id)}>
                    {formatVariantOption(v)} — {formatPrice(v.price)}
                    {discountedVariantIds.has(v.id) ? " (already set)" : ""}
                  </option>
                ))}
            </select>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as DiscountMode)}
              className="h-10 rounded-lg border border-ink-200 px-2 text-sm"
            >
              <option value="percent">% off</option>
              <option value="amount">₹ off</option>
            </select>
            <Input
              type="number"
              min={0}
              max={mode === "percent" ? 100 : undefined}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAdd();
                }
              }}
              placeholder={mode === "percent" ? "e.g. 15" : "e.g. 500"}
              className="h-10 w-24"
            />
            {selectedVariant && (
              <button
                type="button"
                onClick={handleAdd}
                disabled={busy || !variantId || !value}
                className="h-10 rounded-lg bg-brand-solid px-4 text-sm font-semibold text-white hover:bg-brand-solid-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy ? "Saving..." : "Save discount"}
              </button>
            )}
          </>
        )}
      </div>

      {justSaved && <p className="mt-2 text-sm text-green-600">Discount saved.</p>}
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
    </div>
  );
}
