import type { MetadataRoute } from "next";

import { API_BASE_URL } from "@/lib/api";

const SITE_URL = "https://www.jbmbuildcare.com";

interface SitemapProduct {
  slug: string;
  updatedAt: string;
}

/**
 * Lists every public page for search engines to crawl — without this, pages
 * only get indexed if Google happens to stumble onto a link to them, which
 * can leave products missing from search results entirely. Product pages
 * are fetched live from the public API (status=ACTIVE only, same filter the
 * storefront itself uses) so a newly added product shows up here on its own,
 * and a draft/archived one is never listed.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/products`, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/refund-policy`, changeFrequency: "yearly", priority: 0.2 },
  ];

  let productPages: MetadataRoute.Sitemap = [];
  try {
    const res = await fetch(`${API_BASE_URL}/products?limit=100`, {
      next: { revalidate: 3600 },
    });
    const body = await res.json();
    const products: SitemapProduct[] = body.data?.items ?? body.items ?? [];

    productPages = products.map((p) => ({
      url: `${SITE_URL}/products/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    }));
  } catch {
    // A sitemap missing this build's products is far better than the route
    // 500ing and search engines getting nothing at all.
  }

  return [...staticPages, ...productPages];
}
