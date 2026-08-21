import { NotificationType } from "@prisma/client";

import { prisma } from "../../database/prisma.js";
import { AppError } from "../../shared/errors/AppError.js";

import { ListNotificationsQuery } from "./notifications.validation.js";

interface CreateNotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
}

/**
 * Internal helper called from other modules (orders, leads, tasks) as a
 * best-effort side effect — callers wrap this in try/catch so a notification
 * failure never breaks the primary operation it's attached to.
 */
export const createNotification = (data: CreateNotificationInput) =>
  prisma.notification.create({ data });

/**
 * Staff-facing links need the right dashboard prefix for whoever the
 * notification is actually going to — Lead/Task assignment is Manager-only
 * in every UI flow today, but the underlying assignedToId field has no role
 * restriction, so this stays correct if an Admin is ever assigned directly.
 */
export const getStaffBasePath = async (
  userId: string
): Promise<"/admin" | "/manager"> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  return user?.role === "ADMIN" ? "/admin" : "/manager";
};

export const listNotifications = async (
  userId: string,
  query: ListNotificationsQuery
) => {
  const [items, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId, ...(query.unreadOnly ? { read: false } : {}) },
      orderBy: { createdAt: "desc" },
      take: query.limit,
    }),
    prisma.notification.count({ where: { userId, read: false } }),
  ]);

  return { items, unreadCount };
};

export const markRead = async (userId: string, id: string) => {
  const notification = await prisma.notification.findUnique({ where: { id } });

  if (!notification || notification.userId !== userId) {
    throw new AppError("Notification not found", 404, "NOTIFICATION_NOT_FOUND");
  }

  return prisma.notification.update({
    where: { id },
    data: { read: true },
  });
};

export const markAllRead = async (userId: string) => {
  await prisma.notification.updateMany({
    where: { userId, read: false },
    data: { read: true },
  });

  return { success: true, message: "All notifications marked as read" };
};
