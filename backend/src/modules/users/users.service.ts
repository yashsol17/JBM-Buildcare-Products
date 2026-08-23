import { Permission, Role, User } from "@prisma/client";

import { prisma } from "../../database/prisma.js";
import {
  DEFAULT_MANAGER_PERMISSIONS,
  effectivePermissions,
} from "../../shared/permissions.js";
import { config } from "../../config/env.js";
import { AppError } from "../../shared/errors/AppError.js";
import { sendEmail } from "../../shared/email/resend.client.js";
import { staffInviteEmail } from "../../shared/email/templates.js";
import { generateRandomToken, sha256Hex } from "../../utils/crypto.js";
import { STAFF_INVITE_EXPIRY_MINUTES } from "../../constants/auth.constants.js";

import {
  CreateStaffUserInput,
  UpdateStaffUserInput,
} from "./users.validation.js";

export interface StaffUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  isActive: boolean;
  /** Effective capabilities — always the full set for an Admin. */
  permissions: Permission[];
  createdAt: Date;
}

const toStaffUser = (user: User): StaffUser => ({
  id: user.id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  permissions: effectivePermissions(user),
  createdAt: user.createdAt,
});

export const listStaffUsers = async (): Promise<StaffUser[]> => {
  const users = await prisma.user.findMany({
    // Removed staff stay in the table so their audit trail (stock movements,
    // orders they touched) keeps resolving, but they must not appear in the
    // Staff page — otherwise an admin sees a colleague who has left and can
    // toggle "Active" back on, which reads as re-hiring them but actually
    // does nothing, because deletedAt still blocks the login.
    where: { role: { in: [Role.ADMIN, Role.MANAGER] }, deletedAt: null },
    orderBy: { createdAt: "desc" },
  });

  return users.map(toStaffUser);
};

export const createStaffUser = async (
  data: CreateStaffUserInput
): Promise<StaffUser> => {
  const existing = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existing) {
    throw new AppError("Email already registered", 409, "EMAIL_TAKEN");
  }

  const user = await prisma.user.create({
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      role: data.role,
      emailVerified: true,
      // Admins derive their capabilities from the role, so the stored array is
      // only meaningful for managers.
      permissions:
        data.role === Role.MANAGER
          ? (data.permissions ?? DEFAULT_MANAGER_PERMISSIONS)
          : [],
    },
  });

  const rawToken = generateRandomToken();

  await prisma.passwordReset.create({
    data: {
      userId: user.id,
      token: sha256Hex(rawToken),
      expiresAt: new Date(
        Date.now() + STAFF_INVITE_EXPIRY_MINUTES * 60 * 1000
      ),
    },
  });

  const setupLink = `${config.frontend.url}/reset-password?token=${rawToken}`;

  if (config.nodeEnv !== "production") {
    console.log(`[dev] Account setup link for ${user.email}: ${setupLink}`);
  }

  await sendEmail({
    to: user.email,
    subject: "You've been added to JBM Buildcare Products",
    html: staffInviteEmail(user.firstName, data.role, setupLink),
  });

  return toStaffUser(user);
};

export const updateStaffUser = async (
  id: string,
  data: UpdateStaffUserInput,
  currentUserId: string
): Promise<StaffUser> => {
  if (id === currentUserId) {
    throw new AppError(
      "You cannot change your own role or active status here",
      400,
      "CANNOT_MODIFY_SELF"
    );
  }

  const user = await prisma.user.findUnique({ where: { id } });

  if (
    !user ||
    user.deletedAt ||
    (user.role !== Role.ADMIN && user.role !== Role.MANAGER)
  ) {
    throw new AppError("Staff account not found", 404, "USER_NOT_FOUND");
  }

  const nextRole = data.role ?? user.role;

  // Keep the stored array consistent with the role: promoting to Admin clears
  // it (Admins implicitly have everything), demoting to Manager seeds the
  // defaults unless an explicit set was supplied.
  let permissions: Permission[] | undefined;

  if (nextRole === Role.ADMIN) {
    permissions = [];
  } else if (data.permissions) {
    permissions = data.permissions;
  } else if (user.role === Role.ADMIN && nextRole === Role.MANAGER) {
    permissions = DEFAULT_MANAGER_PERMISSIONS;
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      ...(data.role !== undefined ? { role: data.role } : {}),
      ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      ...(permissions !== undefined ? { permissions } : {}),
    },
  });

  if (data.isActive === false) {
    await prisma.session.deleteMany({ where: { userId: id } });
  }

  return toStaffUser(updated);
};
