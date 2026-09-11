import { Response } from "express";

import { config } from "../config/env.js";
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  REFRESH_TOKEN_TTL_MS,
} from "../constants/auth.constants.js";

// The API and the storefront are on unrelated domains (onrender.com vs. the
// custom domain), not same-site subdomains — a "lax" cookie is never sent on
// the cross-site fetch() calls the frontend makes, and a cookie's Domain
// attribute can't be set to a domain the API isn't actually served from.
// Cross-site cookies need SameSite=None (which itself requires Secure).
const baseCookieOptions = {
  httpOnly: true,
  secure: config.nodeEnv === "production",
  sameSite: (config.nodeEnv === "production" ? "none" : "lax") as
    | "none"
    | "lax",
  domain: config.cookie.domain || undefined,
  path: "/",
};

export const setAuthCookies = (
  res: Response,
  accessToken: string,
  refreshToken: string
) => {
  res.cookie(ACCESS_TOKEN_COOKIE, accessToken, {
    ...baseCookieOptions,
    maxAge: 15 * 60 * 1000,
  });

  res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, {
    ...baseCookieOptions,
    maxAge: REFRESH_TOKEN_TTL_MS,
  });
};

export const clearAuthCookies = (res: Response) => {
  res.clearCookie(ACCESS_TOKEN_COOKIE, baseCookieOptions);
  res.clearCookie(REFRESH_TOKEN_COOKIE, baseCookieOptions);
};
