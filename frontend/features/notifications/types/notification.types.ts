export type NotificationType =
  | "ORDER_STATUS"
  | "LEAD_ASSIGNED"
  | "TASK_ASSIGNED"
  | "CUSTOMER_ASSIGNED"
  | "COMPLAINT_ASSIGNED";

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string | null;
  read: boolean;
  createdAt: string;
}
