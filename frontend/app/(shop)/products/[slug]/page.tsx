import type { Metadata } from "next";

import { getProduct } from "@/features/products/api/products.api";
import { localisedDescription } from "@/features/products/utils/description";
import ProductDetailClient from "./ProductDetailClient";

const SITE_URL = "https://www.jbmbuildcare.com";

/**
 * The actual page content is fully client-rendered (ProductDetailClient —
 * cart state, variant selection, language switching all need to run in the
 * browser), so this file's only job is the one thing a client component
 * can't do: give each product its own title/description instead of every
 * product on the site sharing the root layout's generic one. A crawler
 * seeing 40+ pages all titled "JBM Buildcare Products" reasonably treats
 * them as duplicate/low-value and stops bothering to index most of them —
 * this is what actually fixes that, not a cosmetic tweak.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  try {
    const res = await getProduct(slug);
    const product = res.data.product;

    const rawDescription =
      localisedDescription(product, "en") ??
      `${product.name} from ${product.category.name} — JBM Buildcare Products.`;
    const description =
      rawDescription.length > 160 ? `${rawDescription.slice(0, 157)}...` : rawDescription;

    const title = `${product.name} | JBM Buildcare Products`;
    const url = `${SITE_URL}/products/${product.slug}`;
    const image = product.images.find((img) => img.isPrimary)?.url ?? product.images[0]?.url;

    return {
      title,
      description,
      alternates: { canonical: url },
      openGraph: {
        title,
        description,
        url,
        images: image ? [{ url: image }] : undefined,
      },
    };
  } catch {
    // A product that 404s or a backend hiccup still needs *some* metadata —
    // the client component below handles the actual "not found" message.
    return { title: "Product | JBM Buildcare Products" };
  }
}

export default function ProductDetailPage() {
  return <ProductDetailClient />;
}
