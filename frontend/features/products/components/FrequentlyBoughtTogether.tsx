"use client";

import { useEffect, useState } from "react";

import { getCrossSellProducts } from "@/features/crm/api/crm.api";
import { Product } from "../types/product.types";
import ProductCard from "./ProductCard";

interface FrequentlyBoughtTogetherProps {
  productId: string;
}

/**
 * "Frequently bought together" — ranked from real order co-occurrence, not a
 * static rule. Renders nothing if there's no purchase history to draw on yet,
 * rather than showing an empty section.
 */
export default function FrequentlyBoughtTogether({
  productId,
}: FrequentlyBoughtTogetherProps) {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    getCrossSellProducts(productId)
      .then((res) => setProducts(res.data.products))
      .catch(() => {
        // Quiet failure — this is a supplementary section, not core content.
      });
  }, [productId]);

  if (products.length === 0) return null;

  return (
    <div className="mt-12 border-t border-slate-200 pt-8">
      <h2 className="text-xl font-bold text-[#214B8F]">Frequently Bought Together</h2>
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
