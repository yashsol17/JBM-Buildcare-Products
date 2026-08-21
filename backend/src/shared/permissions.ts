import { Permission, Role } from "@prisma/client";

export type { Permission };

export const ALL_PERMISSIONS: Permission[] = [
  "MANAGE_PRODUCTS",
  "MANAGE_INVENTORY",
  "MANAGE_ORDERS",
  "MANAGE_USERS",
  "VIEW_REPORTS",
  "MANAGE_CRM",
];

/// What a newly created MANAGER starts with. Admins can then grant or revoke
/// individual capabilities per manager from the Staff page.
export const DEFAULT_MANAGER_PERMISSIONS: Permission[] = [
  "MANAGE_PRODUCTS",
  "MANAGE_INVENTORY",
  "MANAGE_ORDERS",
];

export interface PermissionSubject {
  role: Role;
  permissions: Permission[];
}

/**
 * ADMIN always has every capability (so an admin can never lock themselves or
 * each other out), USER never has any, and MANAGER is driven entirely by the
 * per-account `permissions` array.
 */
export const can = (
  subject: PermissionSubject,
  permission: Permission
): boolean => {
  if (subject.role === Role.ADMIN) return true;
  if (subject.role === Role.USER) return false;
  return subject.permissions.includes(permission);
};

/** The effective capability list for a user, for sending to the frontend. */
export const effectivePermissions = (
  subject: PermissionSubject
): Permission[] => {
  if (subject.role === Role.ADMIN) return [...ALL_PERMISSIONS];
  if (subject.role === Role.USER) return [];
  return subject.permissions;
};
