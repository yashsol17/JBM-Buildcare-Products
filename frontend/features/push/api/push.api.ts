import { api } from "@/lib/api";

export const registerPushToken = (token: string) =>
  api.post<{ success: boolean }>("/push-tokens", { token });
