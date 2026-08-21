import rateLimit from "express-rate-limit";

/**
 * Baseline anti-scraping/anti-DoS limiter applied to every request.
 * Generous enough that no legitimate user should ever hit it.
 */
export const globalRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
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
