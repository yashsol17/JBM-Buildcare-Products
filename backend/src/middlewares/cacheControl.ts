import { NextFunction, Request, Response } from "express";

/**
 * Sets a Cache-Control header so the browser can reuse a recent response
 * instead of re-fetching on every navigation back to a page it's already
 * seen — the actual "fast repeat responses" mechanism, handled natively by
 * the browser's own HTTP cache rather than any custom client-side code.
 *
 * Only wire this onto GET routes whose response either doesn't depend on the
 * caller's identity, or where a short staleness window after a login/logout
 * on the same browser is an acceptable trade-off (documented per-route).
 * Never apply to cart/orders/addresses/auth/reports/CRM/inventory or any
 * other endpoint that must always reflect the latest state.
 */
export const cacheControl = (directive: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    res.setHeader("Cache-Control", directive);
    next();
  };
};

/**
 * `private` — cached only in the requesting browser's own cache, never a
 * shared proxy/CDN. Short max-age with stale-while-revalidate: an instant
 * response from cache while a fresh copy is fetched in the background, so
 * the *next* navigation is already up to date. Used for storefront catalog
 * routes that vary slightly by auth state (staff sees drafts/inactive
 * categories too) — see products.routes.ts / categories.routes.ts for the
 * specific trade-off reasoning.
 */
export const privateShortCache = cacheControl(
  "private, max-age=30, stale-while-revalidate=120"
);

/** Genuinely public, auth-independent data that changes rarely. */
export const publicLongCache = cacheControl(
  "public, max-age=300, stale-while-revalidate=600"
);
