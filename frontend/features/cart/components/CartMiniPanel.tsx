"use client";

import Link from "next/link";

import { useCart } from "../context/CartContext";
import {
  formatPrice,
  formatVariantLabel,
} from "@/features/products/utils/format";

interface CartMiniPanelProps {
  onNavigate: () => void;
}

export default function CartMiniPanel({ onNavigate }: CartMiniPanelProps) {
  const { cart } = useCart();
  const items = cart?.items ?? [];
  const total = items.reduce(
    (sum, item) => sum + parseFloat(item.variant.price) * item.quantity,
    0
  );

  return (
    <div className="w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
      <div className="border-b border-slate-100 px-4 py-3">
        <p className="text-sm font-semibold text-slate-700">
          Your Cart {items.length > 0 && `(${items.length} item${items.length > 1 ? "s" : ""})`}
        </p>
      </div>

      {items.length === 0 ? (
        <div className="px-4 py-6 text-center">
          <p className="text-sm text-slate-400">Your cart is empty.</p>
          <Link
            href="/products"
            onClick={onNavigate}
            className="mt-2 inline-block text-sm font-semibold text-[#214B8F] hover:underline"
          >
            Browse products
          </Link>
        </div>
      ) : (
        <>
          <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
            {items.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">
                    {item.variant.product.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatVariantLabel(item.variant.unit, item.variant.value)} &times;{" "}
                    {item.quantity}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-medium text-slate-800">
                  {formatPrice(parseFloat(item.variant.price) * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <div className="border-t border-slate-100 px-4 py-3">
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">Total</span>
              <span className="font-bold text-slate-800">{formatPrice(total)}</span>
            </div>

            <div className="mt-3 flex gap-2">
              <Link
                href="/cart"
                onClick={onNavigate}
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-center text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={onNavigate}
                className="flex-1 rounded-xl bg-[#214B8F] px-3 py-2 text-center text-sm font-semibold text-white hover:bg-[#173A70]"
              >
                Checkout
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
