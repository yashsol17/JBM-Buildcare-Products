import { Permission, Role } from "@prisma/client";

export interface SafeUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  role: Role;
  avatarUrl: string | null;
  termsAcceptedAt: Date | null;
  /** Effective capabilities, so the frontend can gate staff UI. */
  permissions: Permission[];
}
