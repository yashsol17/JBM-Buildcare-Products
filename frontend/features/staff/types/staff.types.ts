import { Permission } from "@/features/auth/types/auth.types";

export type StaffRole = "ADMIN" | "MANAGER";

export interface StaffUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: StaffRole;
  isActive: boolean;
  permissions: Permission[];
  createdAt: string;
}

export interface StaffListResponse {
  success: boolean;
  data: { users: StaffUser[] };
}

export interface StaffResponse {
  success: boolean;
  data: { user: StaffUser };
}
