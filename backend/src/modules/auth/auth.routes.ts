import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";
import { imageUpload } from "../../middlewares/upload.js";
import { createAuthRateLimit } from "../../middlewares/rateLimit.js";

import {
  register,
  verifyEmailHandler,
  resendOtpHandler,
  loginUser,
  googleAuthHandler,
  refreshHandler,
  logoutHandler,
  forgotPasswordHandler,
  resetPasswordHandler,
  meHandler,
  updateProfileHandler,
  updateAvatarHandler,
} from "./auth.controller.js";

const router = Router();

// Rate-limited: the classic brute-force / credential-stuffing / spam-signup
// / OTP-guessing targets. Each route gets its own independent limiter — a
// shared instance would let attempts on one endpoint burn another's budget
// on the same IP. Not applied to /refresh, /logout or /me — those fire on
// every normal page load for an already-legitimate session.
router.post("/register", createAuthRateLimit(10, 60), register);
router.post("/verify-email", createAuthRateLimit(10), verifyEmailHandler);
router.post("/resend-otp", createAuthRateLimit(8), resendOtpHandler);
router.post("/login", createAuthRateLimit(10), loginUser);
router.post("/google", createAuthRateLimit(20), googleAuthHandler);
router.post("/refresh", refreshHandler);
router.post("/logout", logoutHandler);
router.post("/forgot-password", createAuthRateLimit(5, 60), forgotPasswordHandler);
router.post("/reset-password", createAuthRateLimit(10), resetPasswordHandler);
router.get("/me", authenticate, meHandler);
router.patch("/me", authenticate, updateProfileHandler);
router.post(
  "/me/avatar",
  authenticate,
  imageUpload.single("avatar"),
  updateAvatarHandler
);

export default router;
