import { prisma } from "../database/prisma.js";
import { AUTOMATED_ACTOR } from "../shared/crm/crmActivity.js";
import { CART_REMINDER_SCHEDULE_HOURS } from "../constants/crm.constants.js";
import { dispatchCartReminder } from "../modules/crm/crm.service.js";

const CHECK_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes, matching the fulfilment job's cadence

/**
 * 3 automated reminders per abandonment, on the schedule in
 * CART_REMINDER_SCHEDULE_HOURS — 3h after the cart was last touched, then
 * 24h after that, then 48h after that. reminderCount tracks which of the 3
 * a cart is on; reminderSentAt anchors the next one, except for the very
 * first reminder, which anchors off the cart's own updatedAt instead (there
 * being no previous reminder yet).
 *
 * If the customer touches the cart again after a reminder went out,
 * reminderCount resets to 0 — that's a fresh abandonment, not a
 * continuation of the old one, so it gets its own 3h/24h/48h cycle rather
 * than picking up wherever the old one left off.
 *
 * Deliberately simple rather than a real scheduler, same reasoning as
 * jobs/fulfilmentReminders.ts: this process runs continuously on a single
 * Render instance, so a periodic check against each cart's own timestamps
 * is enough, and survives a restart without losing anything.
 */
const checkAbandonedCarts = async () => {
  try {
    // A touch after the last reminder means the customer came back — reset
    // before evaluating anything below, so this tick's due-check already
    // sees a clean slate for carts like that.
    await prisma.$executeRaw`
      UPDATE carts
      SET "reminderCount" = 0
      WHERE "reminderCount" > 0
        AND "reminderSentAt" IS NOT NULL
        AND "updatedAt" > "reminderSentAt"
    `;

    const candidates = await prisma.cart.findMany({
      where: { reminderCount: { lt: CART_REMINDER_SCHEDULE_HOURS.length }, items: { some: {} } },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
        items: {
          include: { variant: { include: { product: { select: { name: true } } } } },
        },
      },
    });

    const now = Date.now();

    for (const cart of candidates) {
      const anchor = cart.reminderCount === 0 ? cart.updatedAt : cart.reminderSentAt;
      if (!anchor) continue; // reminderCount > 0 always has a reminderSentAt; guards the type only.

      const delayHours = CART_REMINDER_SCHEDULE_HOURS[cart.reminderCount];
      const dueAt = anchor.getTime() + delayHours * 60 * 60 * 1000;
      if (now < dueAt) continue;

      await dispatchCartReminder(cart, AUTOMATED_ACTOR);
    }
  } catch (err) {
    console.error("Abandoned cart reminder check failed:", err);
  }
};

export const startCartReminderJob = () => {
  setInterval(checkAbandonedCarts, CHECK_INTERVAL_MS);
};
