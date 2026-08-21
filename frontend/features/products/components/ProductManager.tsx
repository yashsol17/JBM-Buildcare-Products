"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
import DatasheetManager from "./DatasheetManager";

const STATUS_STYLES: Record<string, string> = {
  DRAFT: "bg-slate-100 text-slate-600",
  ACTIVE: "bg-green-100 text-green-700",
  ARCHIVED: "bg-slate-100 text-slate-400",
};

type View = "list" | "create" | "edit";

export default function ProductManager() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [view, setView] = useState<View>("list");
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
      <Card className="rounded-2xl border border-slate-200 p-8 text-center">
        <p className="text-slate-500">
          No categories exist yet. An Admin needs to create at least one
          category under <span className="font-semibold">/admin/categories</span>{" "}
          before products can be added.
        </p>
      </Card>
    );
  }

  if (view === "create") {
    return (
      <Card className="rounded-2xl border border-slate-200 p-6">
        <h2 className="mb-4 text-xl font-bold text-[#214B8F]">New Product</h2>
        <ProductForm
          mode="create"
          categories={categories}
          onSaved={(product) => {
            setActiveProduct(product);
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
        <Card className="rounded-2xl border border-slate-200 p-6">
          <h2 className="mb-4 text-xl font-bold text-[#214B8F]">
            Edit Product
          </h2>
          <ProductForm
            mode="edit"
            product={activeProduct}
            categories={categories}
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

        <Card className="rounded-2xl border border-slate-200 p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-700">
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

        <Card className="rounded-2xl border border-slate-200 p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-700">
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

        <Card className="rounded-2xl border border-slate-200 p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-700">Images</h2>
          <ImageManager
            productId={activeProduct.id}
            images={activeProduct.images}
            onChange={(images) =>
              setActiveProduct((p) => (p ? { ...p, images } : p))
            }
          />
        </Card>

        <Button variant="outline" className="rounded-xl" onClick={() => setView("list")}>
          Back to list
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#214B8F]">Products</h1>
        <Button
          onClick={() => setView("create")}
          className="rounded-xl bg-[#214B8F] hover:bg-[#173A70]"
        >
          <Plus className="mr-2 h-4 w-4" /> New Product
        </Button>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-slate-400">Loading...</p>
      ) : products.length === 0 ? (
        <p className="text-slate-400">No products yet.</p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Variants</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {product.name}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {product.category.name}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[product.status]}`}
                    >
                      {product.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {product.variants.length === 0
                      ? "—"
                      : `${product.variants.length} size(s) from ${formatPrice(
                          Math.min(...product.variants.map((v) => parseFloat(v.price)))
                        )}`}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setActiveProduct(product);
                          setView("edit");
                        }}
                        className="text-slate-400 hover:text-[#214B8F]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(product)}
                        className="text-slate-400 hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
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
