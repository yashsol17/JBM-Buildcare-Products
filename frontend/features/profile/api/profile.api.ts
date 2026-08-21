import { api } from "@/lib/api";
import { UserResponse } from "@/features/auth/types/auth.types";

export interface UpdateProfileInput {
  firstName?: string;
  lastName?: string;
  phone?: string;
  acceptedTerms?: true;
}

export const updateProfile = (data: UpdateProfileInput) =>
  api.patch<UserResponse>("/auth/me", data);

export const uploadAvatar = (file: File) => {
  const formData = new FormData();
  formData.append("avatar", file);
  return api.upload<UserResponse>("/auth/me/avatar", formData);
};
