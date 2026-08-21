import { Role } from "../types/auth.types";

export const ROLE_REDIRECT: Record<Role, string> = {
  ADMIN: "/admin",
  MANAGER: "/manager",
  USER: "/products",
};

export const OTP_LENGTH = 6;
export const OTP_RESEND_COOLDOWN_SECONDS = 60;
