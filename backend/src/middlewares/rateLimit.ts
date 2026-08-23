import rateLimit from "express-rate-limit";

/**
 * Baseline anti-scraping/anti-DoS backstop applied to every request. This is
 * deliberately NOT the abuse protection — that's `createAuthRateLimit` below,
 * which caps the sensitive endpoints tightly and per-route. This one only
 * exists to stop something hammering the API wholesale.
 *
 * Counted per IP, not per user, and it runs before authentication so it has no
 * user to key on. That matters: everyone behind one NAT'd connection (an
 * office, a college, shared WiFi) shares a single budget. A page load costs
 * roughly three calls, so a handful of colleagues browsing normally can burn
 * hundreds of requests between them in minutes — the old limit of 300 was low
 * enough to lock out real users while still being trivially sidestepped by any
 * scraper willing to rotate IPs, which is the worst of both.
 */
export const globalRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 1500,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many requests. Please try again later." },
});

/**
 * One independent counter per call — each sensitive auth endpoint gets its
 * own budget rather than sharing a single instance (and therefore a single
 * counter) across routes. A shared instance would let a few register
 * attempts eat into a different user's login budget on the same IP, which
 * is a real false-positive risk on shared/NAT'd connections (offices,
 * campus WiFi) — confirmed while testing this against /auth/login.
 */
export const createAuthRateLimit = (limit: number, windowMinutes = 15) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many attempts. Please wait a few minutes and try again.",
    },
  });
