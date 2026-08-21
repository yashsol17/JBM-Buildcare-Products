import { api } from "@/lib/api";
import { AppNotification } from "../types/notification.types";

export const listNotifications = (params: { unreadOnly?: boolean; limit?: number } = {}) => {
  const query = new URLSearchParams();
  if (params.unreadOnly) query.set("unreadOnly", "true");
  if (params.limit) query.set("limit", String(params.limit));
  const qs = query.toString();

  return api.get<{ success: boolean; data: { items: AppNotification[]; unreadCount: number } }>(
    `/notifications${qs ? `?${qs}` : ""}`
  );
};

export const markNotificationRead = (id: string) =>
  api.patch<{ success: boolean; data: { notification: AppNotification } }>(
    `/notifications/${id}/read`
  );

export const markAllNotificationsRead = () =>
  api.post<{ success: boolean; message: string }>("/notifications/read-all");
