import bcrypt from "bcrypt";

import { prisma } from "../../database/prisma";

import {
  generateAccessToken,
  generateRefreshToken,
} from "./auth.utils";

import {
  RegisterInput,
  LoginInput,
} from "./auth.validation";

/* ===========================================================
   REGISTER
=========================================================== */

export const registerUser = async (data: RegisterInput) => {
  // Check if email already exists
  const existingUser = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });

  if (existingUser) {
    throw new Error("Email already registered");
  }

  // Hash password
  const passwordHash = await bcrypt.hash(data.password, 10);

  // Create user
  const user = await prisma.user.create({
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      passwordHash,
    },
  });

  // Return safe response
  return {
    success: true,
    message: "User registered successfully",
    data: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    },
  };
};

/* ===========================================================
   LOGIN
=========================================================== */

export const login = async (data: LoginInput) => {
  // Find user
  const user = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });

  if (!user) {
    throw new Error("Invalid email or password");
  }

  // Check whether the user has a password
  if (!user.passwordHash) {
    throw new Error(
      "This account uses Google Sign-In. Please sign in with Google."
    );
  }

  // Compare password
  const isPasswordValid = await bcrypt.compare(
    data.password,
    user.passwordHash
  );

  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }

  // Generate tokens
  const accessToken = generateAccessToken(
    user.id,
    user.role
  );

  const refreshToken = generateRefreshToken(
    user.id
  );

  // Save refresh token
  await prisma.session.create({
    data: {
      refreshToken,
      expiresAt: new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000
      ),
      userId: user.id,
    },
  });

  // Return response
  return {
    success: true,
    message: "Login successful",
    data: {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      },
    },
  };
};