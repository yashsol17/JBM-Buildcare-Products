"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Loader2, Menu, Search } from "lucide-react";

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

/** Which slice of the catalogue is showing. "category" also needs a slug,
 *  tracked separately in activeCategory. */
type View = "most-loved" | "all" | "category";

export default function ProductsPageClient() {
  const t = useT();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [view, setView] = useState<View>("most-loved");
  const [activeCategory, setActiveCategory] = useState<string | undefined>();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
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

  // Closes the "+More" menu on an outside click or Escape — same pattern as
  // the language switcher's menu.
  useEffect(() => {
    if (!moreOpen) return;

    const onPointerDown = (e: MouseEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setMoreOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [moreOpen]);

  const selectedCategory = categories.find((c) => c.slug === activeCategory);

  // First page — refetched whenever the filter or search changes. Debounced so
  // typing doesn't fire a request per keystroke.
  useEffect(() => {
    const timeout = setTimeout(() => {
      setLoading(true);
      setPage(1);

      listProducts({
        category: view === "category" ? activeCategory : undefined,
        featured: view === "most-loved" ? true : undefined,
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
  }, [view, activeCategory, search]);

  const loadMore = useCallback(() => {
    const next = page + 1;
    setLoadingMore(true);

    listProducts({
      category: view === "category" ? activeCategory : undefined,
      featured: view === "most-loved" ? true : undefined,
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
  }, [view, activeCategory, search, page]);

  const hasMore = products.length < total;

  return (
    <>
      <HeroBanner />

      <main id="our-products" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-10">
      <div className="relative rounded-3xl border border-ink-200/70 bg-surface p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        {/* Soft, blurred color wash echoing the Dolphin mark's own palette
            (navy, magenta, green, cyan) — same technique as the admin
            dashboard header. Restrained in light mode; dark mode runs the
            same blobs more saturated so it reads as an ambient glow against
            the near-black background instead of a wash against white.
            Clipped to its own layer (not the whole card) so the "+More"
            category dropdown below isn't cut off by the same overflow-hidden
            that keeps these blobs inside the rounded corners. */}
        <div className="absolute inset-0 overflow-hidden rounded-3xl" aria-hidden="true">
          <div className="hero-blob hero-blob-a -left-24 -top-28 h-80 w-80 bg-brand-solid/[0.12] dark:bg-brand-solid/[0.42]" />
          <div className="hero-blob hero-blob-b -top-16 left-1/4 h-72 w-72 bg-[#2bb3c0]/[0.12] dark:bg-[#2bb3c0]/[0.38]" />
          <div
            className="hero-blob hero-blob-a right-10 -top-24 h-72 w-72 bg-brand-accent/[0.10] dark:bg-brand-accent/[0.34]"
            style={{ animationDelay: "-6s" }}
          />
          <div
            className="hero-blob hero-blob-b -right-20 -bottom-20 h-64 w-64 bg-[#7cb342]/[0.10] dark:bg-[#7cb342]/[0.30]"
            style={{ animationDelay: "-11s" }}
          />
        </div>

        <h1 className="relative text-3xl font-bold tracking-tight text-brand">{t("products.title")}</h1>
        <p className="relative mt-2 text-ink-500">{t("products.subtitle")}</p>

        <div className="relative mt-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setView("most-loved");
                setActiveCategory(undefined);
              }}
              className={cn(
                "rounded-xl border px-4 py-1.5 text-sm font-medium shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all",
                view === "most-loved"
                  ? "border-brand bg-brand-solid text-white shadow-[0_4px_12px_-4px_rgba(33,75,143,0.4)]"
                  : "border-ink-200/70 bg-surface text-ink-600 hover:border-brand/25 hover:bg-brand-subtle"
              )}
            >
              {t("products.mostLoved")}
            </button>

            <button
              onClick={() => {
                setView("all");
                setActiveCategory(undefined);
              }}
              className={cn(
                "rounded-xl border px-4 py-1.5 text-sm font-medium shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all",
                view === "all"
                  ? "border-brand bg-brand-solid text-white shadow-[0_4px_12px_-4px_rgba(33,75,143,0.4)]"
                  : "border-ink-200/70 bg-surface text-ink-600 hover:border-brand/25 hover:bg-brand-subtle"
              )}
            >
              {t("products.all")}
            </button>

            {/* Every other category lives behind this menu instead of its own
                pill — with 8 of them, showing all as pills pushed the search
                box around and wrapped awkwardly on narrower screens. */}
            <div ref={moreRef} className="relative">
              <button
                onClick={() => setMoreOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={moreOpen}
                className={cn(
                  "flex items-center gap-1.5 rounded-xl border px-4 py-1.5 text-sm font-medium shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all",
                  view === "category"
                    ? "border-brand bg-brand-solid text-white shadow-[0_4px_12px_-4px_rgba(33,75,143,0.4)]"
                    : "border-ink-200/70 bg-surface text-ink-600 hover:border-brand/25 hover:bg-brand-subtle"
                )}
              >
                <Menu className="h-4 w-4 shrink-0" />
                <span>{view === "category" && selectedCategory ? selectedCategory.name : t("products.more")}</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0" />
              </button>

              {moreOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-full z-50 mt-2 min-w-48 overflow-hidden rounded-xl border border-ink-200/70 bg-surface py-1 shadow-lg"
                >
                  {categories.map((cat) => {
                    const active = view === "category" && activeCategory === cat.slug;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={active}
                        onClick={() => {
                          setView("category");
                          setActiveCategory(cat.slug);
                          setMoreOpen(false);
                        }}
                        className={cn(
                          "flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-brand-subtle",
                          active ? "font-semibold text-brand" : "text-ink-700"
                        )}
                      >
                        <Check className={cn("h-4 w-4 shrink-0", active ? "opacity-100" : "opacity-0")} />
                        <span>{cat.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="relative shrink-0 sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <Input
              placeholder={t("products.searchPlaceholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 rounded-xl border-ink-200/70 bg-surface pl-9 pr-10 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
            />
            <div className="absolute right-1.5 top-1/2 -translate-y-1/2">
              <VoiceSearchButton onTranscript={setSearch} />
            </div>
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
