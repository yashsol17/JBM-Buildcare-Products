"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

import { ApiError } from "@/lib/api";
import { useAuth } from "@/features/auth/context/AuthContext";
import {
  addCartItem,
  getCart,
  removeCartItem,
  updateCartItem,
} from "../api/cart.api";
import { Cart } from "../types/cart.types";

interface CartContextValue {
  cart: Cart | null;
  itemCount: number;
  loading: boolean;
  error: string | null;
  addItem: (variantId: string, quantity: number) => Promise<void>;
  updateItem: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  refetch: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!user) {
      setCart(null);
      return;
    }

    setLoading(true);
    try {
      const res = await getCart();
      setCart(res.data.cart);
    } catch {
      setCart(null);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    // Intentional fetch-on-mount/user-change to sync the cart with the
    // server; refetch's own setState calls happen after its internal await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refetch();
  }, [refetch]);

  const addItem = async (variantId: string, quantity: number) => {
    setError(null);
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
