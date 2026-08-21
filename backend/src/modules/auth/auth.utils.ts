import { User } from "@prisma/client";
import jwt from "jsonwebtoken";

import { config } from "../../config/env.js";
import { effectivePermissions } from "../../shared/permissions.js";
import { SafeUser } from "./auth.types.js";

export const generateAccessToken = (
  userId: string,
  role: string
) => {
  return jwt.sign(
    {
      userId,
      role,
    },
    config.jwt.accessSecret,
    {
      algorithm: "HS256",
      expiresIn: config.jwt.accessExpiresIn as jwt.SignOptions["expiresIn"],
    }
  );
};

export const generateRefreshToken = (
  userId: string
) => {
  return jwt.sign(
    {
      userId,
    },
    config.jwt.refreshSecret,
    {
      algorithm: "HS256",
      expiresIn: config.jwt.refreshExpiresIn as jwt.SignOptions["expiresIn"],
    }
  );
};

export const toSafeUser = (user: User): SafeUser => ({
  id: user.id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  phone: user.phone,
  role: user.role,
  avatarUrl: user.avatarUrl,
  termsAcceptedAt: user.termsAcceptedAt,
  permissions: effectivePermissions(user),
});