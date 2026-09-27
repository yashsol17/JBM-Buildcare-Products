"use client";

import { useEffect, useState } from "react";
import { Package, Plus, Search, X } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api";
import { listProducts } from "@/features/products/api/products.api";
import { Product } from "@/features/products/types/product.types";
import { addPreferredProduct, removePreferredProduct } from "../api/customers.api";
import { PreferredProduct } from "../types/customer.types";

interface Props {
  customerId: string;
  preferredProducts: PreferredProduct[];
  onChange: (products: PreferredProduct[]) => void;
}

export default function CustomerPreferredProducts({ customerId, preferredProducts, onChange }: Props) {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const term = search.trim();
    if (term.length < 2) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResults([]);
      return;
    }
    const timeout = setTimeout(() => {
      listProducts({ search: term, limit: 6 })
        .then((res) => setResults(res.items))
        .catch(() => setResults([]));
    }, 300);
    return () => clearTimeout(timeout);
  }, [search]);

  const handleAdd = async (productId: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await addPreferredProduct(customerId, productId);
      onChange(res.data.preferredProducts);
      setSearch("");
      setResults([]);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not add product");
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async (productId: string) => {
    setBusy(true);
    setError(null);
    try {
      await removePreferredProduct(customerId, productId);
      onChange(preferredProducts.filter((p) => p.id !== productId));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not remove product");
    } finally {
      setBusy(false);
    }
  };

  const alreadyPreferred = new Set(preferredProducts.map((p) => p.id));

  return (
    <Card className="rounded-2xl border border-ink-200 p-5">
      <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-ink-400">
        <Package className="h-3.5 w-3.5" /> Preferred Products
      </p>

      {preferredProducts.length === 0 ? (
        <p className="mt-2 text-sm text-ink-400">No preferred products recorded yet.</p>
      ) : (
        <ul className="mt-2 flex max-h-[160px] flex-wrap gap-2 overflow-y-auto pr-1 sm:max-h-[220px]">
          {preferredProducts.map((p) => (
            <li
              key={p.id}
              className="flex items-center gap-1.5 rounded-full border border-ink-200 bg-ink-50 px-3 py-1 text-sm text-ink-700"
            >
              {p.name}
              <button
                type="button"
                onClick={() => handleRemove(p.id)}
                disabled={busy}
                aria-label={`Remove ${p.name}`}
                className="text-ink-400 hover:text-destructive"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="relative mt-3">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onBlur={() => setTimeout(() => setResults([]), 150)}
          placeholder="Search catalogue to add a product..."
          className="pl-9"
        />
        {results.length > 0 && (
          <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-ink-200 bg-surface shadow-lg">
            {results.map((p) => (
              <button
                key={p.id}
                type="button"
                disabled={busy || alreadyPreferred.has(p.id)}
                onClick={() => handleAdd(p.id)}
                className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-ink-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="text-ink-800">{p.name}</span>
                {alreadyPreferred.has(p.id) ? (
                  <span className="text-xs text-ink-400">Added</span>
                ) : (
                  <Plus className="h-4 w-4 text-brand" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
    </Card>
  );
}
