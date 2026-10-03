"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api";
import {
  deleteProduct,
  listCategories,
  listProducts,
} from "../api/products.api";
import { Category, Product } from "../types/product.types";
import { formatPrice } from "../utils/format";
import ProductForm from "./ProductForm";
import VariantManager from "./VariantManager";
import ImageManager from "./ImageManager";
import VideoManager from "./VideoManager";
import DatasheetManager from "./DatasheetManager";
import { SpinnerBlock } from "@/components/ui/spinner";

const STATUS_STYLES: Record<string, string> = {
  DRAFT: "bg-ink-100 text-ink-600",
  ACTIVE: "bg-green-100 text-green-700",
  ARCHIVED: "bg-ink-100 text-ink-400",
};

type View = "list" | "create" | "edit";

export default function ProductManager() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [view, setView] = useState<View>("list");
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  // Set when a new product was created but some chosen photos/videos failed.
  const [createNotice, setCreateNotice] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const refresh = () => {
    setLoading(true);
    listProducts({ limit: 100 })
      .then((res) => setProducts(res.items))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Failed to load products")
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    // Intentional fetch-on-mount; refresh's own setState calls happen
    // after its internal await, not synchronously here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
    listCategories()
      .then((res) => setCategories(res.data.categories))
      .catch(() => setCategories([]));
  }, []);

  const handleDelete = async (product: Product) => {
    if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;

    try {
      await deleteProduct(product.id);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete product");
    }
  };

  if (categories.length === 0 && !loading) {
    return (
      <Card className="rounded-2xl border border-ink-200 p-8 text-center">
        <p className="text-ink-500">
          No categories exist yet. An Admin needs to create at least one
          category under <span className="font-semibold">/admin/categories</span>{" "}
          before products can be added.
        </p>
      </Card>
    );
  }

  if (view === "create") {
    return (
      <Card className="rounded-2xl border border-ink-200 p-6">
        <h2 className="mb-4 text-xl font-bold text-brand">New Product</h2>
        <ProductForm
          mode="create"
          categories={categories}
          onSaved={(product, notice) => {
            setActiveProduct(product);
            setCreateNotice(notice ?? null);
            setView("edit");
            refresh();
          }}
          onCancel={() => setView("list")}
        />
      </Card>
    );
  }

  if (view === "edit" && activeProduct) {
    return (
      <div className="space-y-6">
        {createNotice && (
          <p
            role="alert"
            className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800"
          >
            {createNotice}
          </p>
        )}

        <Card className="rounded-2xl border border-ink-200 p-6">
          <h2 className="mb-4 text-xl font-bold text-brand">
            Edit Product
          </h2>
          <ProductForm
            mode="edit"
            product={activeProduct}
            categories={categories}
            formId="edit-product-form"
            hideActions
            onSubmittingChange={setSavingProduct}
            onSaved={(product) => {
              setActiveProduct(product);
              refresh();
            }}
            onCancel={() => {
              setView("list");
              refresh();
            }}
          />
        </Card>

        <Card className="rounded-2xl border border-ink-200 p-6">
          <h2 className="mb-4 text-lg font-semibold text-ink-700">
            Variants
          </h2>
          <VariantManager
            productId={activeProduct.id}
            variants={activeProduct.variants}
            onChange={(variants) =>
              setActiveProduct((p) => (p ? { ...p, variants } : p))
            }
          />
        </Card>

        <Card className="rounded-2xl border border-ink-200 p-6">
          <h2 className="mb-4 text-lg font-semibold text-ink-700">
            Technical Data Sheet
          </h2>
          <DatasheetManager
            productId={activeProduct.id}
            datasheetUrl={activeProduct.datasheetUrl}
            onChange={(product) => {
              setActiveProduct(product);
              refresh();
            }}
          />
        </Card>

        <Card className="rounded-2xl border border-ink-200 p-6">
          <h2 className="mb-4 text-lg font-semibold text-ink-700">Images</h2>
          <ImageManager
            productId={activeProduct.id}
            images={activeProduct.images}
            onChange={(images) =>
              setActiveProduct((p) => (p ? { ...p, images } : p))
            }
          />
        </Card>

        <Card className="rounded-2xl border border-ink-200 p-6">
          <h2 className="mb-4 text-lg font-semibold text-ink-700">Videos</h2>
          <VideoManager
            productId={activeProduct.id}
            videos={activeProduct.videos ?? []}
            onChange={(videos) =>
              setActiveProduct((p) => (p ? { ...p, videos } : p))
            }
          />
        </Card>

        <div className="flex gap-3">
          <Button
            type="submit"
            form="edit-product-form"
            disabled={savingProduct}
            className="rounded-xl bg-brand-solid hover:bg-brand-solid-hover"
          >
            {savingProduct ? "Saving..." : "Save Changes"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="rounded-xl"
            onClick={() => {
              setView("list");
              refresh();
            }}
          >
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  const term = search.trim().toLowerCase();
  const visibleProducts = term
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.category.name.toLowerCase().includes(term)
      )
    : products;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-brand">Products</h1>
        <Button
          onClick={() => setView("create")}
          className="rounded-xl bg-brand-solid hover:bg-brand-solid-hover"
        >
          <Plus className="mr-2 h-4 w-4" /> New Product
        </Button>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {!loading && products.length > 0 && (
        <div className="relative mb-4 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product or category..."
            className="h-11 rounded-xl pl-9"
          />
        </div>
      )}

      {loading ? (
        <SpinnerBlock />
      ) : products.length === 0 ? (
        <p className="text-ink-400">No products yet.</p>
      ) : visibleProducts.length === 0 ? (
        <p className="text-ink-400">No products match &quot;{search.trim()}&quot;.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-ink-200">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-ink-50 text-left text-ink-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Variants</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {visibleProducts.map((product) => (
                <tr key={product.id} className="border-t border-ink-100">
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-ink-800">
                    {product.name}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-ink-500">
                    {product.category.name}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[product.status]}`}
                    >
                      {product.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-ink-500">
                    {product.variants.length === 0
                      ? "—"
                      : `${product.variants.length} size(s) from ${formatPrice(
                          Math.min(...product.variants.map((v) => parseFloat(v.price)))
                        )}`}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setActiveProduct(product);
                          setCreateNotice(null);
                          setView("edit");
                        }}
                        className="flex items-center gap-1.5 rounded-lg border border-ink-200 px-2.5 py-1.5 text-xs font-medium text-ink-600 hover:border-brand hover:text-brand"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(product)}
                        className="flex items-center gap-1.5 rounded-lg border border-ink-200 px-2.5 py-1.5 text-xs font-medium text-ink-600 hover:border-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
