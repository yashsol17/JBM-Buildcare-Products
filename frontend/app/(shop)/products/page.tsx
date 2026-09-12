"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { listCategories, listProducts } from "@/features/products/api/products.api";
import { Category, Product } from "@/features/products/types/product.types";
import ProductCard from "@/features/products/components/ProductCard";
import { ProductGridSkeleton } from "@/features/products/components/ProductCardSkeleton";
import { cn } from "@/lib/utils";
import { useT } from "@/features/i18n/context/LanguageContext";
import VoiceSearchButton from "@/features/search/components/VoiceSearchButton";
import HeroBanner from "@/features/shop/components/HeroBanner";

/**
 * How many products a page of results holds. The API caps this at 100; asking
 * for everything in one call would work today at 44 products but quietly stops
 * working as the catalogue grows, which is exactly how the whole range ended
 * up invisible behind the old unpaginated default of 20.
 */
const PAGE_SIZE = 24;

export default function ProductsPage() {
  const t = useT();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | undefined>();
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    listCategories()
      .then((res) => setCategories(res.data.categories))
      .catch(() => setCategories([]));
  }, []);

  // First page — refetched whenever the filter or search changes. Debounced so
  // typing doesn't fire a request per keystroke.
  useEffect(() => {
    const timeout = setTimeout(() => {
      setLoading(true);
      setPage(1);

      listProducts({
        category: activeCategory,
        search: search || undefined,
        page: 1,
        limit: PAGE_SIZE,
      })
        .then((res) => {
          setProducts(res.items);
          setTotal(res.pagination.total);
        })
        .catch(() => {
          setProducts([]);
          setTotal(0);
        })
        .finally(() => setLoading(false));
    }, 250);

    return () => clearTimeout(timeout);
  }, [activeCategory, search]);

  const loadMore = useCallback(() => {
    const next = page + 1;
    setLoadingMore(true);

    listProducts({
      category: activeCategory,
      search: search || undefined,
      page: next,
      limit: PAGE_SIZE,
    })
      .then((res) => {
        // Appended rather than replaced, and de-duplicated by id: a product
        // added between two requests would otherwise shift the pages and show
        // the same card twice.
        setProducts((prev) => {
          const seen = new Set(prev.map((p) => p.id));
          return [...prev, ...res.items.filter((p) => !seen.has(p.id))];
        });
        setTotal(res.pagination.total);
        setPage(next);
      })
      .catch(() => undefined)
      .finally(() => setLoadingMore(false));
  }, [activeCategory, search, page]);

  const hasMore = products.length < total;

  return (
    <>
      <HeroBanner />

      <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-brand">{t("products.title")}</h1>
      <p className="mt-2 text-ink-500">{t("products.subtitle")}</p>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory(undefined)}
            className={cn(
              "rounded-xl border px-4 py-1.5 text-sm font-medium transition-colors",
              !activeCategory
                ? "border-brand bg-brand-solid text-white"
                : "border-ink-200 text-ink-600 hover:bg-ink-50"
            )}
          >
            {t("products.all")}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.slug)}
              className={cn(
                "rounded-xl border px-4 py-1.5 text-sm font-medium transition-colors",
                activeCategory === cat.slug
                  ? "border-brand bg-brand-solid text-white"
                  : "border-ink-200 text-ink-600 hover:bg-ink-50"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="relative shrink-0 sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <Input
            placeholder={t("products.searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 rounded-xl pl-9 pr-10"
          />
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2">
            <VoiceSearchButton onTranscript={setSearch} />
          </div>
        </div>
      </div>

      {loading ? (
        <ProductGridSkeleton />
      ) : products.length === 0 ? (
        <p className="mt-10 text-center text-ink-400">{t("products.none")}</p>
      ) : (
        <>
          {/* Says how much of the range you are looking at, so a partial list
              never reads as the whole catalogue. */}
          <p className="mt-6 text-sm text-ink-500" aria-live="polite">
            {t("products.showingCount", { shown: products.length, total })}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {hasMore && (
            <div className="mt-8 flex justify-center">
              <Button
                variant="outline"
                onClick={loadMore}
                disabled={loadingMore}
                className="h-11 rounded-xl px-8"
              >
                {loadingMore && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {loadingMore ? t("common.loading") : t("products.loadMore")}
              </Button>
            </div>
          )}
        </>
      )}
      </main>
    </>
  );
}
