import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

import { config } from "../config/env.js";
import { prisma } from "../database/prisma.js";
import { AppError } from "../shared/errors/AppError.js";
import { ACCESS_TOKEN_COOKIE } from "../constants/auth.constants.js";
import { asyncHandler } from "./asyncHandler.js";

interface AccessTokenPayload {
  userId: string;
  role: "ADMIN" | "MANAGER" | "USER";
}

const verifyToken = (token: string): AccessTokenPayload | null => {
  try {
    // Algorithm pinned explicitly rather than left to jsonwebtoken's default
    // inference — standard defense-in-depth against algorithm-confusion
    // attacks, even though this API only ever signs with HS256.
    return jwt.verify(token, config.jwt.accessSecret, {
      algorithms: ["HS256"],
    }) as AccessTokenPayload;
  } catch {
    return null;
  }
};

/**
 * Role and permissions are read from the database rather than the JWT on every
 * authenticated request. That costs one indexed lookup, but it means an Admin
 * revoking a manager's capability (or deactivating an account) takes effect
 * immediately instead of lingering until the 15-minute access token expires.
 */
const loadUser = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      role: true,
      permissions: true,
      isActive: true,
      deletedAt: true,
      firstName: true,
      lastName: true,
    },
  });

  // deletedAt is checked alongside isActive so that an erased account cannot
  // keep using an already-issued token. Nothing sets deletedAt on a user yet,
  // but the column exists and the CRM queries already filter on it — this
  // closes the hole before an account-deletion flow is added rather than
  // after.
  if (!user || !user.isActive || user.deletedAt) return null;

  return {
    id: user.id,
    role: user.role,
    permissions: user.permissions,
    name: `${user.firstName} ${user.lastName}`.trim(),
  };
};

export const authenticate = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies?.[ACCESS_TOKEN_COOKIE];

    if (!token) {
      throw new AppError("Not authenticated", 401, "NOT_AUTHENTICATED");
    }

    const payload = verifyToken(token);

    if (!payload) {
      throw new AppError("Session expired", 401, "TOKEN_EXPIRED");
    }

    const user = await loadUser(payload.userId);

    if (!user) {
      throw new AppError("Account is no longer active", 401, "ACCOUNT_INACTIVE");
    }

    req.user = user;
    next();
  }
);

/**
 * Populates req.user when a valid access token cookie is present, but never
 * rejects the request when it's missing/invalid. For routes that are public
 * but behave differently for authenticated staff (e.g. product listing
 * showing draft items to Admin/Manager).
 */
export const optionalAuthenticate = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies?.[ACCESS_TOKEN_COOKIE];
    const payload = token ? verifyToken(token) : null;

    if (payload) {
      const user = await loadUser(payload.userId);
      if (user) req.user = user;
    }

    next();
  }
);
