"use client";

import { useEffect, useState } from "react";

import { getCrossSellProducts } from "@/features/crm/api/crm.api";
import ProductCard from "@/features/products/components/ProductCard";
import { useT } from "@/features/i18n/context/LanguageContext";
import { Product } from "@/features/products/types/product.types";
import { CartItem } from "../types/cart.types";

interface CartCrossSellProps {
  items: CartItem[];
}

/**
 * Same "frequently bought together" data as the product page, keyed off the
 * most recently added cart item — surfaced here too since bulk-quantity
 * intent is highest right before checkout, not just on the product page.
 */
export default function CartCrossSell({ items }: CartCrossSellProps) {
  const t = useT();
  const [products, setProducts] = useState<Product[]>([]);
  const anchorProductId = items[items.length - 1]?.variant.product.id;

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!anchorProductId) {
        setProducts([]);
        return;
      }

      getCrossSellProducts(anchorProductId, 4)
        .then((res) => setProducts(res.data.products))
        .catch(() => {
          // Quiet failure — this is a supplementary section, not core content.
        });
    }, 0);

    return () => clearTimeout(timeout);
  }, [anchorProductId]);

  const cartProductIds = new Set(items.map((item) => item.variant.product.id));
  const recommendations = products.filter((p) => !cartProductIds.has(p.id));

  if (recommendations.length === 0) return null;

  return (
    <div className="mt-8 border-t border-ink-200 pt-6">
      <h2 className="text-lg font-semibold text-ink-700">{t("cart.alsoBought")}</h2>
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {recommendations.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
