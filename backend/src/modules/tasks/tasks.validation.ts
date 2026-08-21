import { z } from "zod";

import { freeTextSchema } from "../../shared/validation/patterns.js";

export const taskStatusSchema = z.enum(["PENDING", "DONE"]);

export const createTaskSchema = z.object({
  title: freeTextSchema(200, 2),
  description: freeTextSchema(2000).optional(),
  dueDate: z.coerce.date(),
  assignedToId: z.string().uuid().optional(),
  leadId: z.string().uuid().optional(),
  customerId: z.string().uuid().optional(),
  recurrenceDays: z.coerce.number().int().positive().max(365).optional(),
});

export const updateTaskSchema = z.object({
  title: freeTextSchema(200, 2).optional(),
  description: freeTextSchema(2000).nullable().optional(),
  dueDate: z.coerce.date().optional(),
  status: taskStatusSchema.optional(),
  assignedToId: z.string().uuid().optional(),
  recurrenceDays: z.coerce.number().int().positive().max(365).nullable().optional(),
});

export const listTasksQuerySchema = z.object({
  status: taskStatusSchema.optional(),
  overdueOnly: z.coerce.boolean().optional(),
  leadId: z.string().uuid().optional(),
  customerId: z.string().uuid().optional(),
  limit: z.coerce.number().int().positive().max(200).optional().default(100),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type ListTasksQuery = z.infer<typeof listTasksQuerySchema>;
