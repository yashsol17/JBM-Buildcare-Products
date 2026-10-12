import type { Metadata } from "next";

import ProductsPageClient from "./ProductsPageClient";

export const metadata: Metadata = {
  title: "Our Products | JBM Buildcare Products",
  description:
    "Browse JBM Buildcare Products' full catalogue of bonding agents, plasters, wall putty and primer, and wall finishing solutions.",
  alternates: { canonical: "https://www.jbmbuildcare.com/products" },
};

export default function ProductsPage() {
  return <ProductsPageClient />;
}
