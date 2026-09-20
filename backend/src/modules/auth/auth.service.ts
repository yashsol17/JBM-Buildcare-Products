import bcrypt from "bcrypt";
import { OAuth2Client } from "google-auth-library";

import { prisma } from "../../database/prisma.js";
import { config } from "../../config/env.js";
import { AppError } from "../../shared/errors/AppError.js";
import { sendEmail } from "../../shared/email/resend.client.js";
import {
  verificationCodeEmail,
  passwordResetEmail,
} from "../../shared/email/templates.js";
import { generateOtp, hashOtp, verifyOtp } from "../../utils/otp.js";
import { generateRandomToken, sha256Hex } from "../../utils/crypto.js";
import {
  uploadImage as uploadToCloudinary,
  deleteImage as deleteFromCloudinary,
} from "../../shared/cloudinary/cloudinary.client.js";
import {
  OTP_MAX_ATTEMPTS,
  REFRESH_TOKEN_TTL_MS,
} from "../../constants/auth.constants.js";

import {
  generateAccessToken,
  generateRefreshToken,
  toSafeUser,
} from "./auth.utils.js";

import {
  RegisterInput,
  LoginInput,
  VerifyEmailInput,
  ResendOtpInput,
  GoogleAuthInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  UpdateProfileInput,
} from "./auth.validation.js";

const googleClient = new OAuth2Client(config.google.clientId);

/* ===========================================================
   SESSION HELPERS
=========================================================== */

const issueSession = async (userId: string, role: string) => {
  const accessToken = generateAccessToken(userId, role);
  const refreshToken = generateRefreshToken(userId);

  await prisma.session.create({
    data: {
      refreshToken,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
      userId,
    },
  });

  return { accessToken, refreshToken };
};

const sendVerificationCode = async (userId: string, email: string) => {
  const code = generateOtp();

  await prisma.emailVerification.create({
    data: {
      userId,
      codeHash: hashOtp(code),
      expiresAt: new Date(
        Date.now() + config.otp.expiryMinutes * 60 * 1000
      ),
    },
  });

  if (config.nodeEnv !== "production") {
    console.log(`[dev] Verification code for ${email}: ${code}`);
  }

  await sendEmail({
    to: email,
    subject: "Verify your email - JBM Buildcare Products",
    html: verificationCodeEmail(code),
  });
};

/* ===========================================================
   REGISTER
=========================================================== */

export const registerUser = async (data: RegisterInput) => {
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existingUser) {
    throw new AppError("Email already registered", 409, "EMAIL_TAKEN");
  }

  const existingPhone = await prisma.user.findUnique({
    where: { phone: data.phone },
  });

  if (existingPhone) {
    throw new AppError(
      "This mobile number is already registered",
      409,
      "PHONE_TAKEN"
    );
  }

  const passwordHash = await bcrypt.hash(data.password, 12);

  const user = await prisma.user.create({
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      termsAcceptedAt: new Date(),
      passwordHash,
    },
  });

  await sendVerificationCode(user.id, user.email);

  return {
    success: true,
    message: "Verification code sent to your email",
    data: { email: user.email },
  };
};

/* ===========================================================
   VERIFY EMAIL
=========================================================== */

export const verifyEmail = async (data: VerifyEmailInput) => {
  const user = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  if (user.emailVerified) {
    throw new AppError(
      "Email is already verified. Please sign in.",
      400,
      "ALREADY_VERIFIED"
    );
  }

  const record = await prisma.emailVerification.findFirst({
    where: { userId: user.id, consumedAt: null },
    orderBy: { createdAt: "desc" },
  });

  if (!record) {
    throw new AppError(
      "No verification code found. Please request a new one.",
      400,
      "OTP_NOT_FOUND"
    );
  }

  if (record.expiresAt < new Date()) {
    throw new AppError(
      "Verification code expired. Please request a new one.",
      400,
      "OTP_EXPIRED"
    );
  }

  if (record.attempts >= OTP_MAX_ATTEMPTS) {
    throw new AppError(
      "Too many incorrect attempts. Please request a new code.",
      429,
      "OTP_LOCKED"
    );
  }

  if (!verifyOtp(data.code, record.codeHash)) {
    await prisma.emailVerification.update({
      where: { id: record.id },
      data: { attempts: { increment: 1 } },
    });

    throw new AppError("Invalid verification code", 400, "OTP_INVALID");
  }

  await prisma.emailVerification.update({
    where: { id: record.id },
    data: { consumedAt: new Date() },
  });

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: { emailVerified: true, lastLoginAt: new Date() },
  });

  const { accessToken, refreshToken } = await issueSession(
    updatedUser.id,
    updatedUser.role
  );

  return {
    success: true,
    message: "Email verified successfully",
    data: {
      user: toSafeUser(updatedUser),
      accessToken,
      refreshToken,
    },
  };
};

/* ===========================================================
   RESEND OTP
=========================================================== */

export const resendOtp = async (data: ResendOtpInput) => {
  const user = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  if (user.emailVerified) {
    throw new AppError(
      "Email is already verified. Please sign in.",
      400,
      "ALREADY_VERIFIED"
    );
  }

  const lastRecord = await prisma.emailVerification.findFirst({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  if (lastRecord) {
    const cooldownMs = config.otp.resendCooldownSeconds * 1000;
    const elapsedMs = Date.now() - lastRecord.createdAt.getTime();

    if (elapsedMs < cooldownMs) {
      const waitSeconds = Math.ceil((cooldownMs - elapsedMs) / 1000);
      throw new AppError(
        `Please wait ${waitSeconds}s before requesting another code`,
        429,
        "OTP_COOLDOWN"
      );
    }
  }

  await sendVerificationCode(user.id, user.email);

  return {
    success: true,
    message: "Verification code resent",
  };
};

/* ===========================================================
   LOGIN
=========================================================== */

export const login = async (data: LoginInput) => {
  const user = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (!user) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  if (!user.passwordHash) {
    throw new AppError(
      "This account uses Google Sign-In. Please sign in with Google.",
      401,
      "GOOGLE_ONLY"
    );
  }

  const isPasswordValid = await bcrypt.compare(
    data.password,
    user.passwordHash
  );

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  if (!user.isActive || user.deletedAt) {
    throw new AppError("This account has been disabled", 403, "ACCOUNT_DISABLED");
  }

  if (!user.emailVerified) {
    throw new AppError(
      "Please verify your email before signing in",
      403,
      "EMAIL_NOT_VERIFIED"
    );
  }

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  const { accessToken, refreshToken } = await issueSession(
    updatedUser.id,
    updatedUser.role
  );

  return {
    success: true,
    message: "Login successful",
    data: {
      user: toSafeUser(updatedUser),
      accessToken,
      refreshToken,
    },
  };
};

/* ===========================================================
   GOOGLE AUTH
=========================================================== */

export const googleAuth = async (data: GoogleAuthInput) => {
  const ticket = await googleClient.verifyIdToken({
    idToken: data.idToken,
    audience: config.google.clientId,
  }).catch(() => {
    throw new AppError("Invalid Google token", 401, "INVALID_GOOGLE_TOKEN");
  });

  const payload = ticket.getPayload();

  if (!payload || !payload.email) {
    throw new AppError("Invalid Google token", 401, "INVALID_GOOGLE_TOKEN");
  }

  if (payload.email_verified === false) {
    throw new AppError(
      "Google account email is not verified",
      401,
      "GOOGLE_EMAIL_UNVERIFIED"
    );
  }

  // Normalize to match the lowercase-on-registration convention used everywhere
  // else (auth.validation.ts) — Google doesn't guarantee lowercase emails, and a
  // casing mismatch here would silently create a duplicate account instead of
  // linking to the existing one.
  const email = payload.email.toLowerCase();

  let user = await prisma.user.findUnique({
    where: { googleId: payload.sub },
  });

  if (!user) {
    const existingByEmail = await prisma.user.findUnique({
      where: { email },
    });

    if (existingByEmail) {
      user = await prisma.user.update({
        where: { id: existingByEmail.id },
        data: {
          googleId: payload.sub,
          emailVerified: true,
          avatarUrl: existingByEmail.avatarUrl ?? payload.picture ?? null,
        },
      });
    } else {
      user = await prisma.user.create({
        data: {
          firstName: payload.given_name ?? "Google",
          lastName: payload.family_name ?? "User",
          email,
          googleId: payload.sub,
          emailVerified: true,
          avatarUrl: payload.picture ?? null,
        },
      });
    }
  }

  if (!user.isActive || user.deletedAt) {
    throw new AppError("This account has been disabled", 403, "ACCOUNT_DISABLED");
  }

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  const { accessToken, refreshToken } = await issueSession(
    updatedUser.id,
    updatedUser.role
  );

  return {
    success: true,
    message: "Login successful",
    data: {
      user: toSafeUser(updatedUser),
      accessToken,
      refreshToken,
    },
  };
};

/* ===========================================================
   REFRESH
=========================================================== */

export const refreshSession = async (refreshToken: string | undefined) => {
  if (!refreshToken) {
    throw new AppError("Not authenticated", 401, "NOT_AUTHENTICATED");
  }

  const session = await prisma.session.findUnique({
    where: { refreshToken },
  });

  if (!session || session.expiresAt < new Date()) {
    throw new AppError("Session expired", 401, "SESSION_EXPIRED");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
  });

  if (!user || !user.isActive || user.deletedAt) {
    throw new AppError("Session expired", 401, "SESSION_EXPIRED");
  }

  await prisma.session.delete({ where: { id: session.id } });

  const tokens = await issueSession(user.id, user.role);

  return {
    success: true,
    data: {
      user: toSafeUser(user),
      ...tokens,
    },
  };
};

/* ===========================================================
   LOGOUT
=========================================================== */

export const logout = async (refreshToken: string | undefined) => {
  if (refreshToken) {
    await prisma.session.deleteMany({ where: { refreshToken } });
  }

  return { success: true, message: "Logged out" };
};

/* ===========================================================
   FORGOT / RESET PASSWORD
=========================================================== */

export const forgotPassword = async (data: ForgotPasswordInput) => {
  const user = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (user) {
    const rawToken = generateRandomToken();

    await prisma.passwordReset.create({
      data: {
        userId: user.id,
        token: sha256Hex(rawToken),
        expiresAt: new Date(
          Date.now() + config.passwordReset.expiryMinutes * 60 * 1000
        ),
      },
    });

    // A Google-created account has no password yet, so for it this is
    // "set", not "reset" — the wording of the email and of the page the link
    // opens (`mode=set`) follows.
    const isFirstPassword = !user.passwordHash;

    const resetLink = `${config.frontend.url}/reset-password?token=${rawToken}${
      isFirstPassword ? "&mode=set" : ""
    }`;

    if (config.nodeEnv !== "production") {
      console.log(`[dev] Password reset link for ${user.email}: ${resetLink}`);
    }

    await sendEmail({
      to: user.email,
      subject: isFirstPassword
        ? "Set your password - JBM Buildcare Products"
        : "Reset your password - JBM Buildcare Products",
      html: passwordResetEmail(resetLink, isFirstPassword),
    });
  }

  return {
    success: true,
    message: "If that email exists, a reset link has been sent",
  };
};

export const resetPassword = async (data: ResetPasswordInput) => {
  const tokenHash = sha256Hex(data.token);

  const record = await prisma.passwordReset.findUnique({
    where: { token: tokenHash },
  });

  if (!record || record.expiresAt < new Date()) {
    throw new AppError(
      "Invalid or expired reset link",
      400,
      "INVALID_RESET_TOKEN"
    );
  }

  const before = await prisma.user.findUnique({
    where: { id: record.userId },
    select: { passwordHash: true },
  });
  const wasFirstPassword = !before?.passwordHash;

  const passwordHash = await bcrypt.hash(data.password, 12);

  await prisma.user.update({
    where: { id: record.userId },
    data: { passwordHash },
  });

  await prisma.passwordReset.deleteMany({ where: { userId: record.userId } });
  await prisma.session.deleteMany({ where: { userId: record.userId } });

  return {
    success: true,
    message: wasFirstPassword
      ? "Password set. You can now sign in with your email and password or with Google."
      : "Password reset successful. Please sign in again.",
  };
};

/* ===========================================================
   ME
=========================================================== */

export const getMe = async (userId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user || !user.isActive || user.deletedAt) {
    throw new AppError("Not authenticated", 401, "NOT_AUTHENTICATED");
  }

  return {
    success: true,
    data: { user: toSafeUser(user) },
  };
};

/* ===========================================================
   UPDATE PROFILE (self-service — name and mobile number)
=========================================================== */

export const updateProfile = async (userId: string, data: UpdateProfileInput) => {
  if (data.phone) {
    const existingPhone = await prisma.user.findFirst({
      where: { phone: data.phone, id: { not: userId } },
    });

    if (existingPhone) {
      throw new AppError(
        "This mobile number is already registered",
        409,
        "PHONE_TAKEN"
      );
    }
  }

  const { acceptedTerms, ...rest } = data;

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      ...rest,
      ...(acceptedTerms ? { termsAcceptedAt: new Date() } : {}),
    },
  });

  return {
    success: true,
    message: "Profile updated",
    data: { user: toSafeUser(user) },
  };
};

/* ===========================================================
   AVATAR UPLOAD
=========================================================== */

export const updateAvatar = async (
  userId: string,
  file: Express.Multer.File
) => {
  const existing = await prisma.user.findUnique({ where: { id: userId } });

  if (!existing) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  const { url, publicId } = await uploadToCloudinary(
    file.buffer,
    `jbm-buildcare/avatars/${userId}`
  );

  // Only clean up a previous self-uploaded avatar — a Google-sourced one has
  // no publicId (it lives on Google's CDN, not ours) and there's nothing to
  // delete on our side.
  if (existing.avatarPublicId) {
    await deleteFromCloudinary(existing.avatarPublicId);
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: { avatarUrl: url, avatarPublicId: publicId },
  });

  return {
    success: true,
    message: "Profile photo updated",
    data: { user: toSafeUser(user) },
  };
};
