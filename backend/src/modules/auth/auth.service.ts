import bcrypt from "bcrypt";

import { prisma } from "../../database/prisma";
import { RegisterInput } from "./auth.validation";

export const registerUser = async (data: RegisterInput) => {
  // Check whether the email already exists
  const existingUser = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });

  if (existingUser) {
    throw new Error("Email already registered");
  }

  // Hash the password
  const passwordHash = await bcrypt.hash(data.password, 10);

  // Create the user
  const user = await prisma.user.create({
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      passwordHash,
    },
  });

  // Return the user (without the password)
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