"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from "react";

import { ApiError } from "@/lib/api";
import { useAuth } from "@/features/auth/context/AuthContext";
import { getVariantsByIds } from "@/features/products/api/products.api";
import {
  addCartItem,
  getCart,
  removeCartItem,
  updateCartItem,
} from "../api/cart.api";
import {
  GuestCartLine,
  addGuestLine,
  clearGuestCart,
  readGuestCart,
  writeGuestCart,
} from "../utils/guestCart";
import { Cart } from "../types/cart.types";

interface CartContextValue {
  cart: Cart | null;
  itemCount: number;
  loading: boolean;
  error: string | null;
  /** True while a guest's cart is held in this browser rather than on the server. */
  isGuestCart: boolean;
  addItem: (variantId: string, quantity: number) => Promise<void>;
  updateItem: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  refetch: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

/** Guests have no server-side cart rows, so item ids are derived from the variant. */
const GUEST_ITEM_PREFIX = "guest:";
const guestItemId = (variantId: string) => `${GUEST_ITEM_PREFIX}${variantId}`;

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isGuestCart = !user;

  // Guards the sign-in merge so it runs once per sign-in, not on every
  // subsequent refetch.
  const mergedForUser = useRef<string | null>(null);

  /**
   * Turns the stored `{ variantId, quantity }` lines into a renderable cart by
   * looking the variants up server-side. Anything that has since been
   * deactivated or deleted simply drops out — and is pruned from storage so it
   * doesn't get re-requested forever.
   */
  const buildGuestCart = useCallback(async (lines: GuestCartLine[]) => {
    if (lines.length === 0) return { id: "guest", items: [] };

    const res = await getVariantsByIds(lines.map((l) => l.variantId));
    const byId = new Map(res.data.variants.map((v) => [v.id, v]));

    const surviving = lines.filter((l) => byId.has(l.variantId));
    if (surviving.length !== lines.length) writeGuestCart(surviving);

    return {
      id: "guest",
      items: surviving.map((line) => ({
        id: guestItemId(line.variantId),
        variantId: line.variantId,
        quantity: line.quantity,
        variant: byId.get(line.variantId)!,
      })),
    };
  }, []);

  const refetch = useCallback(async () => {
    setLoading(true);

    try {
      if (!user) {
        setCart(await buildGuestCart(readGuestCart()));
        return;
      }

      // First load after signing in: fold whatever was collected as a guest
      // into the real cart. addCartItem sums quantities server-side, so an
      // item already in the account cart isn't duplicated.
      if (mergedForUser.current !== user.id) {
        mergedForUser.current = user.id;
        const pending = readGuestCart();

        for (const line of pending) {
          try {
            await addCartItem(line.variantId, line.quantity);
          } catch {
            // Out of stock or no longer sold — skip it rather than blocking
            // the rest of the merge.
          }
        }

        if (pending.length > 0) clearGuestCart();
      }

      const res = await getCart();
      setCart(res.data.cart);
    } catch {
      setCart(user ? null : { id: "guest", items: [] });
    } finally {
      setLoading(false);
    }
  }, [user, buildGuestCart]);

  useEffect(() => {
    // Intentional fetch-on-mount/user-change to sync the cart with the
    // server; refetch's own setState calls happen after its internal await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refetch();
  }, [refetch]);

  const addItem = async (variantId: string, quantity: number) => {
    setError(null);

    if (!user) {
      const lines = addGuestLine(readGuestCart(), variantId, quantity);
      writeGuestCart(lines);
      setCart(await buildGuestCart(lines));
      return;
    }

    try {
      const res = await addCartItem(variantId, quantity);
      setCart(res.data.cart);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not add to cart");
      throw err;
    }
  };

  // Both update/remove apply the change to local state immediately, before
  // the request resolves — the quantity or removal shows up instantly
  // instead of waiting a round-trip, and rolls back to the pre-change cart
  // if the server rejects it (e.g. a stock check that only the backend can
  // make authoritatively). The server's response then replaces the guess
  // with ground truth either way.
  const updateItem = async (itemId: string, quantity: number) => {
    setError(null);
    const previousCart = cart;

    setCart((prev) =>
      prev
        ? {
            ...prev,
            items: prev.items.map((item) =>
              item.id === itemId ? { ...item, quantity } : item
            ),
          }
        : prev
    );

    if (!user) {
      const variantId = itemId.slice(GUEST_ITEM_PREFIX.length);
      writeGuestCart(
        readGuestCart().map((l) =>
          l.variantId === variantId ? { ...l, quantity } : l
        )
      );
      return;
    }

    try {
      const res = await updateCartItem(itemId, quantity);
      setCart(res.data.cart);
    } catch (err) {
      setCart(previousCart);
      setError(err instanceof ApiError ? err.message : "Could not update cart");
      throw err;
    }
  };

  const removeItem = async (itemId: string) => {
    setError(null);
    const previousCart = cart;

    setCart((prev) =>
      prev ? { ...prev, items: prev.items.filter((item) => item.id !== itemId) } : prev
    );

    if (!user) {
      const variantId = itemId.slice(GUEST_ITEM_PREFIX.length);
      writeGuestCart(readGuestCart().filter((l) => l.variantId !== variantId));
      return;
    }

    try {
      const res = await removeCartItem(itemId);
      setCart(res.data.cart);
    } catch (err) {
      setCart(previousCart);
      setError(err instanceof ApiError ? err.message : "Could not remove item");
      throw err;
    }
  };

  const itemCount =
    cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <CartContext.Provider
      value={{
        cart,
        itemCount,
        loading,
        error,
        isGuestCart,
        addItem,
        updateItem,
        removeItem,
        refetch,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);

  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }

  return ctx;
}
