import { api } from "@/lib/api";
import { Task, TaskStatus } from "../types/task.types";

const buildQuery = (params: object) => {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params) as [string, string | number | boolean | undefined][]) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const qs = query.toString();
  return qs ? `?${qs}` : "";
};

export interface CreateTaskInput {
  title: string;
  description?: string;
  dueDate: string;
  assignedToId?: string;
  leadId?: string;
  customerId?: string;
  recurrenceDays?: number;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  dueDate?: string;
  status?: TaskStatus;
  assignedToId?: string;
  recurrenceDays?: number | null;
}

export const createTask = (data: CreateTaskInput) =>
  api.post<{ success: boolean; data: { task: Task } }>("/tasks", data);

export interface ListTasksParams {
  status?: TaskStatus;
  overdueOnly?: boolean;
  leadId?: string;
  customerId?: string;
  limit?: number;
}

export const listTasks = (params: ListTasksParams = {}) =>
  api.get<{ success: boolean; data: { tasks: Task[] } }>(`/tasks${buildQuery(params)}`);

export const updateTask = (id: string, data: UpdateTaskInput) =>
  api.patch<{ success: boolean; data: { task: Task } }>(`/tasks/${id}`, data);

export const deleteTask = (id: string) =>
  api.del<{ success: boolean; message: string }>(`/tasks/${id}`);
