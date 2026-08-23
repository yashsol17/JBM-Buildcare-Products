"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Package,
  Search,
  ShoppingBag,
  UserPlus,
  Users,
  X,
} from "lucide-react";

import { useAuth } from "@/features/auth/context/AuthContext";
import { useT } from "@/features/i18n/context/LanguageContext";
import VoiceSearchButton from "./VoiceSearchButton";
import { globalSearch } from "../api/search.api";
import { GlobalSearchResults } from "../types/search.types";

const EMPTY_RESULTS: GlobalSearchResults = {
  products: [],
  orders: [],
  customers: [],
  leads: [],
};

export default function GlobalSearch() {
  const t = useT();
  const router = useRouter();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GlobalSearchResults>(EMPTY_RESULTS);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Search is staff-only, so every result routes into the admin/manager
  // workspace — never the customer-facing storefront pages, which would drop
  // staff into the shop layout with a cart and a customer's own order history.
  const base = user?.role === "ADMIN" ? "/admin" : "/manager";

  const handleClose = () => {
    setOpen(false);
    setQuery("");
    setResults(EMPTY_RESULTS);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        handleClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    // Modal mounts this render — focus needs to wait a tick for the input
    // to actually exist in the DOM.
    const timeout = setTimeout(() => inputRef.current?.focus(), 0);
    return () => clearTimeout(timeout);
  }, [open]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const trimmed = query.trim();
      if (trimmed.length < 2) {
        setResults(EMPTY_RESULTS);
        return;
      }

      setLoading(true);
      globalSearch(trimmed)
        .then((res) => setResults(res.data))
        .catch(() => setResults(EMPTY_RESULTS))
        .finally(() => setLoading(false));
    }, 300);

    return () => clearTimeout(timeout);
  }, [query]);

  const goTo = (href: string) => {
    handleClose();
    router.push(href);
  };

  const hasQuery = query.trim().length >= 2;
  const hasAnyResults =
    results.products.length > 0 ||
    results.orders.length > 0 ||
    results.customers.length > 0 ||
    results.leads.length > 0;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-1 rounded-xl border border-ink-200 px-3 py-1.5 text-sm text-ink-500 hover:bg-ink-50"
      >
        <Search className="h-4 w-4" />
        <span className="hidden sm:inline">{t("staff.searchEverything")}</span>
        <kbd className="ml-2 hidden rounded border border-ink-200 bg-ink-50 px-1.5 py-0.5 text-[10px] font-medium text-ink-400 sm:inline">
          Ctrl K
        </kbd>
      </button>

      {open && (
        <div
          onClick={handleClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-[10vh]"
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl bg-surface shadow-xl"
          >
            <div className="flex items-center gap-2 border-b border-ink-100 px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-ink-400" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("search.placeholder")}
                className="flex-1 border-0 text-sm text-ink-800 outline-none placeholder:text-ink-400"
              />
              <VoiceSearchButton onTranscript={setQuery} />
              <button
                type="button"
                onClick={handleClose}
                aria-label={t("common.close")}
                className="shrink-0 text-ink-400 hover:text-ink-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto">
              {!hasQuery ? (
                <p className="px-4 py-8 text-center text-sm text-ink-400">
                  {t("search.typeMore")}
                </p>
              ) : loading ? (
                <p className="px-4 py-8 text-center text-sm text-ink-400">
                  {t("search.searching")}
                </p>
              ) : !hasAnyResults ? (
                <p className="px-4 py-8 text-center text-sm text-ink-400">
                  {t("search.noMatches")} &quot;{query}&quot;.
                </p>
              ) : (
                <div className="divide-y divide-ink-100">
                  {results.products.length > 0 && (
                    <ResultGroup icon={Package} label={t("tile.products")}>
                      {results.products.map((p) => (
                        <ResultRow
                          key={p.id}
                          onClick={() => goTo(`${base}/products`)}
                          title={p.name}
                          subtitle={p.status}
                        />
                      ))}
                    </ResultGroup>
                  )}

                  {results.orders.length > 0 && (
                    <ResultGroup icon={ShoppingBag} label={t("tile.orders")}>
                      {results.orders.map((o) => (
                        <ResultRow
                          key={o.id}
                          onClick={() =>
                            goTo(
                              `${base}/orders?search=${encodeURIComponent(o.orderNumber)}`
                            )
                          }
                          title={o.orderNumber}
                          subtitle={o.status}
                        />
                      ))}
                    </ResultGroup>
                  )}

                  {results.customers.length > 0 && (
                    <ResultGroup icon={Users} label={t("tile.customers")}>
                      {results.customers.map((c) => (
                        <ResultRow
                          key={c.id}
                          onClick={() => goTo(`${base}/crm`)}
                          title={`${c.firstName} ${c.lastName}`}
                          subtitle={c.email}
                        />
                      ))}
                    </ResultGroup>
                  )}

                  {results.leads.length > 0 && (
                    <ResultGroup icon={UserPlus} label={t("tile.leads")}>
                      {results.leads.map((l) => (
                        <ResultRow
                          key={l.id}
                          onClick={() => goTo(`${base}/crm/leads`)}
                          title={l.name}
                          subtitle={l.companyName ?? l.status}
                        />
                      ))}
                    </ResultGroup>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ResultGroup({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Building2;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="py-2">
      <p className="flex items-center gap-1 px-4 py-1 text-[11px] font-semibold uppercase tracking-wide text-ink-400">
        <Icon className="h-3 w-3" /> {label}
      </p>
      {children}
    </div>
  );
}

function ResultRow({
  onClick,
  title,
  subtitle,
}: {
  onClick: () => void;
  title: string;
  subtitle: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full flex-col items-start px-4 py-2 text-left hover:bg-ink-50"
    >
      <span className="text-sm font-medium text-ink-800">{title}</span>
      <span className="text-xs text-ink-500">{subtitle}</span>
    </button>
  );
}
