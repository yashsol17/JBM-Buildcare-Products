"use client";

import Link from "next/link";
import Image from "next/image";
import { Package } from "lucide-react";

import { Card } from "@/components/ui/card";
import { useLanguage } from "@/features/i18n/context/LanguageContext";
import { Product } from "../types/product.types";
import { formatPrice } from "../utils/format";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { t } = useLanguage();
  const primaryImage =
    product.images.find((img) => img.isPrimary) ?? product.images[0];

  const activeVariants = product.variants.filter((v) => v.isActive);
  const lowestPrice = activeVariants.length
    ? Math.min(...activeVariants.map((v) => parseFloat(v.price)))
    : null;
  const isOutOfStock = activeVariants.every((v) => v.stock === 0);

  return (
    <Link href={`/products/${product.slug}`}>
      <Card className="group h-full overflow-hidden rounded-2xl border border-ink-200 p-0 transition-shadow hover:shadow-lg">
        <div className="relative aspect-square w-full bg-ink-50">
          {primaryImage ? (
            <Image
              src={primaryImage.url}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, 25vw"
              className={`object-cover transition-transform group-hover:scale-105 ${
                isOutOfStock ? "opacity-60" : ""
              }`}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-ink-300">
              <Package className="h-12 w-12" />
            </div>
          )}
          {isOutOfStock && (
            <span className="absolute left-2 top-2 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
              {t("products.outOfStock")}
            </span>
          )}
        </div>

        <div className="space-y-1 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-400">
            {product.category.name}
          </p>
          <h3 className="line-clamp-2 font-semibold text-ink-800">
            {product.name}
          </h3>
          {product.enquiryOnly ? (
            <p className="font-semibold text-brand">{t("products.onRequest")}</p>
          ) : (
            lowestPrice !== null && (
              <p className="text-brand font-bold">
                {t("products.priceFrom", { price: formatPrice(lowestPrice) })}
              </p>
            )
          )}
        </div>
      </Card>
    </Link>
  );
}
