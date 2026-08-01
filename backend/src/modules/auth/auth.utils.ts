import jwt from "jsonwebtoken";

import { config } from "../../config/env";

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
      expiresIn: config.jwt.refreshExpiresIn as jwt.SignOptions["expiresIn"],
    }
  );
};