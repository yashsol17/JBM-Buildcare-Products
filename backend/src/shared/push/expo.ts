import { Expo, type ExpoPushMessage } from "expo-server-sdk";

import { prisma } from "../../database/prisma.js";

const expo = new Expo();

/**
 * Pushes a notification to every device a set of users has registered.
 * Best-effort, like the rest of the notification system: a push failure must
 * never surface as an error to whatever business action triggered it (a
 * payment succeeding, an order sitting unfulfilled).
 *
 * Tokens Expo reports as permanently dead (`DeviceNotRegistered` — the app
 * was uninstalled, or the token was replaced by a fresh install) are deleted
 * so the next send doesn't keep retrying them forever.
 */
export const sendPushToUsers = async (
  userIds: string[],
  message: { title: string; body: string; data?: Record<string, unknown>; link?: string }
) => {
  if (userIds.length === 0) return;

  try {
    const tokens = await prisma.pushToken.findMany({
      where: { userId: { in: userIds } },
      select: { id: true, token: true },
    });

    const valid = tokens.filter((t) => Expo.isExpoPushToken(t.token));
    if (valid.length === 0) return;

    const messages: ExpoPushMessage[] = valid.map((t) => ({
      to: t.token,
      sound: "default",
      title: message.title,
      body: message.body,
      data: { link: message.link, ...message.data },
    }));

    const chunks = expo.chunkPushNotifications(messages);
    const deadTokenIds: string[] = [];
    let cursor = 0;

    for (const chunk of chunks) {
      const receipts = await expo.sendPushNotificationsAsync(chunk);
      receipts.forEach((receipt, i) => {
        if (
          receipt.status === "error" &&
          receipt.details?.error === "DeviceNotRegistered"
        ) {
          deadTokenIds.push(valid[cursor + i].id);
        }
      });
      cursor += chunk.length;
    }

    if (deadTokenIds.length > 0) {
      await prisma.pushToken.deleteMany({ where: { id: { in: deadTokenIds } } });
    }
  } catch (err) {
    console.error("Failed to send push notification:", err);
  }
};
