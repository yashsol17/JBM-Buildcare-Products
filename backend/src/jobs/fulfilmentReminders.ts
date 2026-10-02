import { OrderStatus } from "@prisma/client";

import { prisma } from "../database/prisma.js";
import { sendPushToUsers } from "../shared/push/expo.js";
import { listOrderStaff } from "../shared/staff/orderStaff.js";

const REMINDER_DELAY_MS = 3 * 60 * 60 * 1000; // 3 hours
const CHECK_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes

/**
 * A paid order pushes staff once, the moment it's confirmed (see
 * notifyStaffOfPaidOrder). If nobody's moved it out of "ready to fulfil"
 * after a few hours, that first push was easy to miss or dismiss — this
 * nudges once more, and only once, while the order is still sitting there.
 *
 * Deliberately simple rather than a real scheduler: this process runs
 * continuously on a single Render instance, so a periodic check against each
 * order's own timestamps is enough, and survives a restart without losing
 * anything (the next tick just re-evaluates the same `where` clause). It
 * would double-send if this service ever ran as more than one instance.
 */
const checkPendingFulfilment = async () => {
  try {
    const cutoff = new Date(Date.now() - REMINDER_DELAY_MS);

    const pending = await prisma.order.findMany({
      where: {
        status: OrderStatus.CONFIRMED,
        createdAt: { lte: cutoff },
        fulfilReminderSentAt: null,
      },
      select: { id: true, orderNumber: true },
    });

    if (pending.length === 0) return;

    const staff = await listOrderStaff();
    if (staff.length === 0) return;

    const staffIds = staff.map((m) => m.id);

    for (const order of pending) {
      await sendPushToUsers(staffIds, {
        title: "Still waiting to be fulfilled",
        body: `Order ${order.orderNumber} hasn't moved out of "ready to fulfil" yet.`,
        link: "/orders",
      });

      await prisma.order.update({
        where: { id: order.id },
        data: { fulfilReminderSentAt: new Date() },
      });
    }
  } catch (err) {
    console.error("Fulfilment reminder check failed:", err);
  }
};

export const startFulfilmentReminderJob = () => {
  setInterval(checkPendingFulfilment, CHECK_INTERVAL_MS);
};
