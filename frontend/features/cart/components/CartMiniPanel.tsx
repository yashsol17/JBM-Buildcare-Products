"use client";

import Link from "next/link";
import { Sparkle } from "lucide-react";

import { useCart } from "../context/CartContext";
import {
  formatPrice,
  formatVariantLabel,
  getEffectivePrice,
} from "@/features/products/utils/format";
import { useLanguage } from "@/features/i18n/context/LanguageContext";

interface CartMiniPanelProps {
  onNavigate: () => void;
}

export default function CartMiniPanel({ onNavigate }: CartMiniPanelProps) {
  const { t, language } = useLanguage();
  const { cart } = useCart();
  const items = cart?.items ?? [];
  // Discounted rate, not the list price — same figure the full cart page and
  // checkout already charge; this panel was the one place still showing the
  // pre-discount number.
  const lineTotal = (item: (typeof items)[number]) =>
    getEffectivePrice(item.variant.price, item.variant.discountPercent, item.variant.discountAmount) *
    item.quantity;
  const total = items.reduce((sum, item) => sum + lineTotal(item), 0);

  return (
    <div className="w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-ink-200 bg-surface shadow-lg">
      <div className="border-b border-ink-100 px-4 py-3">
        <p className="text-sm font-semibold text-ink-700">
          Your Cart {items.length > 0 && `(${items.length} item${items.length > 1 ? "s" : ""})`}
        </p>
      </div>

      {items.length === 0 ? (
        <div className="px-4 py-6 text-center">
          <p className="text-sm text-ink-400">{t("cart.empty")}</p>
          <Link
            href="/products"
            onClick={onNavigate}
            className="mt-2 inline-block text-sm font-semibold text-brand hover:underline"
          >
            {t("orders.browseProducts")}
          </Link>
        </div>
      ) : (
        <>
          <ul className="max-h-72 divide-y divide-ink-100 overflow-y-auto">
            {items.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink-800">
                    {item.variant.product.name}
                  </p>
                  <p className="text-xs text-ink-500">
                    {formatVariantLabel(item.variant.unit, item.variant.value, language)} &times;{" "}
                    {item.quantity}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-medium text-ink-800">
                  {formatPrice(lineTotal(item))}
                </p>
              </li>
            ))}
          </ul>

          <div className="border-t border-ink-100 px-4 py-3">
            <div className="flex justify-between text-sm">
              <span className="text-ink-600">Total</span>
              <span className="font-bold text-ink-800">{formatPrice(total)}</span>
            </div>

            <div className="mt-3 flex gap-2">
              <Link
                href="/cart"
                onClick={onNavigate}
                className="flex-1 rounded-xl border border-ink-200 px-3 py-2 text-center text-sm font-medium text-ink-700 hover:bg-ink-50"
              >
                {t("cart.viewCart")}
              </Link>
              {/* Same rotating-aura treatment as the product page's Add to
                  Cart and the full cart page's checkout button (see
                  globals.css .cta-aura/.cta-sparkle). */}
              <div className="relative isolate flex-1">
                <span className="cta-aura" aria-hidden="true" />
                <Sparkle
                  className="cta-sparkle absolute -right-1 -top-1.5 z-10 h-3 w-3 fill-white text-white"
                  aria-hidden="true"
                />
                <Link
                  href="/checkout"
                  onClick={onNavigate}
                  className="block rounded-full bg-brand-solid px-3 py-2 text-center text-sm font-semibold text-white hover:bg-brand-solid-hover"
                >
                  Checkout
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
