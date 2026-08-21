"use client";

import { useAuth } from "../context/AuthContext";
import { Permission, SafeUser } from "../types/auth.types";

/**
 * Mirrors the backend's `can()` so the UI hides what the API would reject.
 * This is presentation only — the server still enforces every permission.
 */
export const userCan = (
  user: SafeUser | null,
  permission: Permission
): boolean => {
  if (!user) return false;
  if (user.role === "ADMIN") return true;
  if (user.role === "USER") return false;
  return user.permissions.includes(permission);
};

export const useCan = (permission: Permission): boolean => {
  const { user } = useAuth();
  return userCan(user, permission);
};
