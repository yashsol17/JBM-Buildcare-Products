export type TaskStatus = "PENDING" | "DONE";

export interface Task {
  id: string;
  title: string;
  description: string | null;
  dueDate: string;
  status: TaskStatus;
  completedAt: string | null;
  recurrenceDays: number | null;
  assignedToId: string;
  assignedTo: { id: string; firstName: string; lastName: string };
  leadId: string | null;
  lead: { id: string; name: string } | null;
  customerId: string | null;
  customer: { id: string; firstName: string; lastName: string } | null;
  createdAt: string;
  updatedAt: string;
}
