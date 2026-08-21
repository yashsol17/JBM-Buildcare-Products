import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { setAuthCookies, clearAuthCookies } from "../../utils/cookies.js";
import { REFRESH_TOKEN_COOKIE } from "../../constants/auth.constants.js";
import { AppError } from "../../shared/errors/AppError.js";

import {
  registerSchema,
  loginSchema,
  verifyEmailSchema,
  resendOtpSchema,
  googleAuthSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
} from "./auth.validation.js";

import {
  registerUser,
  verifyEmail,
  resendOtp,
  login,
  googleAuth,
  refreshSession,
  logout,
  forgotPassword,
  resetPassword,
  getMe,
  updateProfile,
  updateAvatar,
} from "./auth.service.js";

export const register = asyncHandler(async (req: Request, res: Response) => {
  const validatedData = registerSchema.parse(req.body);
  const result = await registerUser(validatedData);
  return res.status(201).json(result);
});

export const verifyEmailHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const validatedData = verifyEmailSchema.parse(req.body);
    const result = await verifyEmail(validatedData);

    setAuthCookies(
      res,
      result.data.accessToken,
      result.data.refreshToken
    );

    return res.status(200).json({
      success: result.success,
      message: result.message,
      data: { user: result.data.user },
    });
  }
);

export const resendOtpHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const validatedData = resendOtpSchema.parse(req.body);
    const result = await resendOtp(validatedData);
    return res.status(200).json(result);
  }
);

export const loginUser = asyncHandler(async (req: Request, res: Response) => {
  const validatedData = loginSchema.parse(req.body);
  const result = await login(validatedData);

  setAuthCookies(res, result.data.accessToken, result.data.refreshToken);

  return res.status(200).json({
    success: result.success,
    message: result.message,
    data: { user: result.data.user },
  });
});

export const googleAuthHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const validatedData = googleAuthSchema.parse(req.body);
    const result = await googleAuth(validatedData);

    setAuthCookies(res, result.data.accessToken, result.data.refreshToken);

    return res.status(200).json({
      success: result.success,
      message: result.message,
      data: { user: result.data.user },
    });
  }
);

export const refreshHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE];
    const result = await refreshSession(refreshToken);

    setAuthCookies(res, result.data.accessToken, result.data.refreshToken);

    return res.status(200).json({
      success: result.success,
      data: { user: result.data.user },
    });
  }
);

export const logoutHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE];
    const result = await logout(refreshToken);

    clearAuthCookies(res);

    return res.status(200).json(result);
  }
);

export const forgotPasswordHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const validatedData = forgotPasswordSchema.parse(req.body);
    const result = await forgotPassword(validatedData);
    return res.status(200).json(result);
  }
);

export const resetPasswordHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const validatedData = resetPasswordSchema.parse(req.body);
    const result = await resetPassword(validatedData);
    return res.status(200).json(result);
  }
);

export const meHandler = asyncHandler(async (req: Request, res: Response) => {
  const result = await getMe(req.user!.id);
  return res.status(200).json(result);
});

export const updateProfileHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const validatedData = updateProfileSchema.parse(req.body);
    const result = await updateProfile(req.user!.id, validatedData);
    return res.status(200).json(result);
  }
);

export const updateAvatarHandler = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.file) {
      throw new AppError("No image file provided", 400, "NO_FILE");
    }

    const result = await updateAvatar(req.user!.id, req.file);
    return res.status(200).json(result);
  }
);
