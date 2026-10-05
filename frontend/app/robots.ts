import type { MetadataRoute } from "next";

const SITE_URL = "https://www.jbmbuildcare.com";

/**
 * Keeps account/checkout pages out of search results — nobody should land
 * on someone else's cart or an empty login form from a Google search — while
 * letting the catalogue and informational pages be crawled freely.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/cart",
        "/checkout",
        "/orders",
        "/addresses",
        "/profile",
        "/login",
        "/register",
        "/forgot-password",
        "/reset-password",
        "/verify-email",
        "/admin",
        "/manager",
        "/quote/",
        "/thank-you",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
