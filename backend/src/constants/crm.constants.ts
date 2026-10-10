/** A cart with items untouched for this long counts as "abandoned" — only
 *  used for the admin "Abandoned Carts" list, a longer-horizon view for
 *  staff to eyeball. The automated reminder schedule below runs on its own,
 *  much tighter clock and doesn't consult this constant. */
export const ABANDONED_CART_HOURS = 24;

/** Don't re-send a reminder for the same cart more often than this — guards
 *  the manual "Send Reminder" button specifically (the automated schedule
 *  below already paces itself and never needs this). */
export const CART_REMINDER_COOLDOWN_HOURS = 24;

/**
 * The 3 automated abandoned-cart reminders, in hours. The first fires this
 * many hours after the cart was last touched; each one after that fires this
 * many hours after the *previous* reminder, not from the original
 * abandonment — so index 1 (24h) means "24h after reminder #1", not "24h
 * after the cart was abandoned". See jobs/cartReminders.ts.
 */
export const CART_REMINDER_SCHEDULE_HOURS = [3, 24, 48] as const;

/** How long after delivery to consider an order ready for a review request. */
export const REVIEW_REQUEST_DELAY_DAYS = 7;

/**
 * Rule-based (not ML) customer segmentation, evaluated in this priority
 * order against a customer's real order history:
 *   1. VIP        — lifetime spend at or above the threshold
 *   2. AT_RISK     — has ordered before, but not in this many days
 *   3. NEW         — exactly one order
 *   4. REGULAR     — everyone else with order history
 *   5. NO_ORDERS   — registered but never ordered
 */
export const VIP_MIN_LIFETIME_SPEND = 50000;
export const AT_RISK_DAYS_SINCE_LAST_ORDER = 60;
