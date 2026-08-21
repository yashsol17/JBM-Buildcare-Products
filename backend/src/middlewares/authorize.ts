import { Role } from "@prisma/client";
import { NextFunction, Request, Response } from "express";

import { AppError } from "../shared/errors/AppError.js";

export const authorize = (...roles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401, "NOT_AUTHENTICATED");
    }

    if (!roles.includes(req.user.role)) {
      throw new AppError("Forbidden", 403, "FORBIDDEN");
    }

    next();
  };
};
