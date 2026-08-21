import { api } from "@/lib/api";
import { Permission } from "@/features/auth/types/auth.types";
import { StaffListResponse, StaffResponse, StaffRole } from "../types/staff.types";

export const listStaff = () => api.get<StaffListResponse>("/users");

export const createStaff = (data: {
  firstName: string;
  lastName: string;
  email: string;
  role: StaffRole;
  permissions?: Permission[];
}) => api.post<StaffResponse>("/users", data);

export const updateStaff = (
  id: string,
  data: { role?: StaffRole; isActive?: boolean; permissions?: Permission[] }
) => api.patch<StaffResponse>(`/users/${id}`, data);
