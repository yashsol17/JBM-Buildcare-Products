/**
 * A guest's cart, held in the browser until they sign in.
 *
 * Only `{ variantId, quantity }` is stored — never price, name or stock. Those
 * are re-fetched from the server every time the cart is shown, so a cart left
 * open for a week can't quote a stale price, and nothing here is trusted when
 * the order is finally placed.
 */
const STORAGE_KEY = "jbm.guestCart.v1";

export interface GuestCartLine {
  variantId: string;
  quantity: number;
}

const isLine = (value: unknown): value is GuestCartLine => {
  if (typeof value !== "object" || value === null) return false;
  const line = value as Record<string, unknown>;
  return (
    typeof line.variantId === "string" &&
    line.variantId.length > 0 &&
    typeof line.quantity === "number" &&
    Number.isInteger(line.quantity) &&
    line.quantity > 0
  );
};

export const readGuestCart = (): GuestCartLine[] => {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    // localStorage is user-writable, so anything malformed is discarded
    // rather than allowed to crash the cart on every page load.
    return Array.isArray(parsed) ? parsed.filter(isLine) : [];
  } catch {
    return [];
  }
};

export const writeGuestCart = (lines: GuestCartLine[]): void => {
  if (typeof window === "undefined") return;

  try {
    if (lines.length === 0) {
      window.localStorage.removeItem(STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // Private browsing or a full quota — the cart simply won't persist.
  }
};

export const clearGuestCart = (): void => writeGuestCart([]);

/** Adds to an existing line rather than duplicating it. */
export const addGuestLine = (
  lines: GuestCartLine[],
  variantId: string,
  quantity: number
): GuestCartLine[] => {
  const existing = lines.find((l) => l.variantId === variantId);

  return existing
    ? lines.map((l) =>
        l.variantId === variantId
          ? { ...l, quantity: l.quantity + quantity }
          : l
      )
    : [...lines, { variantId, quantity }];
};
