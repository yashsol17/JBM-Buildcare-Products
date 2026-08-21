import { NextFunction, Request, Response } from "express";

import { AppError } from "../shared/errors/AppError.js";
import { can, Permission } from "../shared/permissions.js";

export const requirePermission = (permission: Permission) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401, "NOT_AUTHENTICATED");
    }

    if (!can(req.user, permission)) {
      throw new AppError("Forbidden", 403, "FORBIDDEN");
    }

    next();
  };
};

/**
 * Passes if the caller holds *any* of the listed permissions. Used where one
 * endpoint legitimately serves two capabilities — e.g. the variant PATCH is
 * both "edit product details" (MANAGE_PRODUCTS) and "adjust stock"
 * (MANAGE_INVENTORY). The controller then narrows further based on which
 * fields the request actually touches.
 */
export const requireAnyPermission = (...permissions: Permission[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401, "NOT_AUTHENTICATED");
    }

    if (!permissions.some((p) => can(req.user!, p))) {
      throw new AppError("Forbidden", 403, "FORBIDDEN");
    }

    next();
  };
};
