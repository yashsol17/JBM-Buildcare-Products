"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { listCategories, listProducts } from "@/features/products/api/products.api";
import { Category, Product } from "@/features/products/types/product.types";
import ProductCard from "@/features/products/components/ProductCard";
import { ProductGridSkeleton } from "@/features/products/components/ProductCardSkeleton";
import { cn } from "@/lib/utils";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | undefined>();
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listCategories()
      .then((res) => setCategories(res.data.categories))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setLoading(true);
      listProducts({ category: activeCategory, search: search || undefined })
        .then((res) => setProducts(res.items))
        .catch(() => setProducts([]))
        .finally(() => setLoading(false));
    }, 250);

    return () => clearTimeout(timeout);
  }, [activeCategory, search]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-[#214B8F]">Our Products</h1>
      <p className="mt-2 text-slate-500">
        Trusted bonding agents, plasters, and wall finishing solutions.
      </p>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory(undefined)}
            className={cn(
              "rounded-xl border px-4 py-1.5 text-sm font-medium transition-colors",
              !activeCategory
                ? "border-[#214B8F] bg-[#214B8F] text-white"
                : "border-slate-200 text-slate-600 hover:bg-slate-50"
            )}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.slug)}
              className={cn(
                "rounded-xl border px-4 py-1.5 text-sm font-medium transition-colors",
                activeCategory === cat.slug
                  ? "border-[#214B8F] bg-[#214B8F] text-white"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 rounded-xl pl-9"
          />
        </div>
      </div>

      {loading ? (
        <ProductGridSkeleton />
      ) : products.length === 0 ? (
        <p className="mt-10 text-center text-slate-400">No products found.</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}
