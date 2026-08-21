/** A cart with items untouched for this long counts as "abandoned". */
export const ABANDONED_CART_HOURS = 24;

/** Don't re-send a reminder for the same cart more often than this. */
export const CART_REMINDER_COOLDOWN_HOURS = 24;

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
