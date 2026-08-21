import { z } from "zod";

import { ALL_PERMISSIONS, Permission } from "../../shared/permissions.js";
import { emailSchema, personNameSchema } from "../../shared/validation/patterns.js";

export const staffRoleSchema = z.enum(["ADMIN", "MANAGER"]);

/// Derived from ALL_PERMISSIONS rather than re-listed, so adding a permission
/// in one place can't silently leave this validator rejecting it.
export const permissionSchema = z.enum(
  ALL_PERMISSIONS as [Permission, ...Permission[]]
);

export const createStaffUserSchema = z.object({
  firstName: personNameSchema,
  lastName: personNameSchema,
  email: emailSchema,
  role: staffRoleSchema,
  /** Only applied to MANAGER accounts; omit to use the manager defaults. */
  permissions: z.array(permissionSchema).optional(),
});

export const updateStaffUserSchema = z.object({
  role: staffRoleSchema.optional(),
  isActive: z.boolean().optional(),
  permissions: z.array(permissionSchema).optional(),
});

export type CreateStaffUserInput = z.infer<typeof createStaffUserSchema>;
export type UpdateStaffUserInput = z.infer<typeof updateStaffUserSchema>;
