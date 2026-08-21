import { Role, TaskStatus } from "@prisma/client";

import { prisma } from "../../database/prisma.js";
import { AppError } from "../../shared/errors/AppError.js";
import {
  createNotification,
  getStaffBasePath,
} from "../notifications/notifications.service.js";

import { CreateTaskInput, ListTasksQuery, UpdateTaskInput } from "./tasks.validation.js";

interface Actor {
  id: string;
  role: Role;
}

const TASK_INCLUDE = {
  assignedTo: { select: { id: true, firstName: true, lastName: true } },
  lead: { select: { id: true, name: true } },
  customer: { select: { id: true, firstName: true, lastName: true } },
} as const;

export const createTask = async (data: CreateTaskInput, actor: Actor) => {
  const assignedToId = data.assignedToId ?? actor.id;

  const task = await prisma.task.create({
    data: {
      title: data.title,
      description: data.description,
      dueDate: data.dueDate,
      recurrenceDays: data.recurrenceDays,
      assignedToId,
      createdById: actor.id,
      leadId: data.leadId,
      customerId: data.customerId,
    },
    include: TASK_INCLUDE,
  });

  if (assignedToId !== actor.id) {
    try {
      const base = await getStaffBasePath(assignedToId);
      await createNotification({
        userId: assignedToId,
        type: "TASK_ASSIGNED",
        title: "New task assigned to you",
        message: `"${task.title}" was assigned to you, due ${task.dueDate.toLocaleDateString("en-IN")}.`,
        link: `${base}/crm/tasks`,
      });
    } catch (err) {
      console.error("Failed to create task-assigned notification:", err);
    }
  }

  return task;
};

/**
 * A Manager sees only their own worklist ("My Tasks") — there's no reason
 * for one Sales Manager to browse another's to-do list day to day. Admin
 * sees everything, for oversight, same split used throughout the CRM module
 * (e.g. the activity log).
 */
export const listTasks = async (query: ListTasksQuery, actor: Actor) => {
  const now = new Date();

  return prisma.task.findMany({
    where: {
      ...(actor.role === Role.ADMIN ? {} : { assignedToId: actor.id }),
      ...(query.status ? { status: query.status } : {}),
      ...(query.leadId ? { leadId: query.leadId } : {}),
      ...(query.customerId ? { customerId: query.customerId } : {}),
      ...(query.overdueOnly
        ? { status: TaskStatus.PENDING, dueDate: { lt: now } }
        : {}),
    },
    include: TASK_INCLUDE,
    orderBy: { dueDate: "asc" },
    take: query.limit,
  });
};

const assertCanModify = (task: { assignedToId: string }, actor: Actor) => {
  if (actor.role !== Role.ADMIN && task.assignedToId !== actor.id) {
    throw new AppError(
      "You can only update your own tasks",
      403,
      "NOT_YOUR_TASK"
    );
  }
};

export const updateTask = async (id: string, data: UpdateTaskInput, actor: Actor) => {
  const existing = await prisma.task.findUnique({ where: { id } });
  if (!existing) throw new AppError("Task not found", 404, "TASK_NOT_FOUND");
  assertCanModify(existing, actor);

  const completingNow = data.status === TaskStatus.DONE && existing.status !== TaskStatus.DONE;

  const updated = await prisma.task.update({
    where: { id },
    data: {
      ...data,
      ...(completingNow ? { completedAt: new Date() } : {}),
    },
    include: TASK_INCLUDE,
  });

  // Recurring task, just completed — spin up the next occurrence rather than
  // requiring the Sales Manager to remember to re-create it manually.
  if (completingNow && existing.recurrenceDays) {
    const nextDueDate = new Date();
    nextDueDate.setDate(nextDueDate.getDate() + existing.recurrenceDays);

    await prisma.task.create({
      data: {
        title: existing.title,
        description: existing.description,
        dueDate: nextDueDate,
        recurrenceDays: existing.recurrenceDays,
        assignedToId: existing.assignedToId,
        createdById: existing.createdById,
        leadId: existing.leadId,
        customerId: existing.customerId,
      },
    });
  }

  return updated;
};

export const deleteTask = async (id: string, actor: Actor) => {
  const existing = await prisma.task.findUnique({ where: { id } });
  if (!existing) throw new AppError("Task not found", 404, "TASK_NOT_FOUND");
  assertCanModify(existing, actor);

  await prisma.task.delete({ where: { id } });
  return { success: true, message: "Task deleted" };
};
