import { api } from "@/lib/api";
import { CartResponse } from "../types/cart.types";

export const getCart = () => api.get<CartResponse>("/cart");

export const addCartItem = (variantId: string, quantity: number) =>
  api.post<CartResponse>("/cart/items", { variantId, quantity });

export const updateCartItem = (itemId: string, quantity: number) =>
  api.patch<CartResponse>(`/cart/items/${itemId}`, { quantity });

export const removeCartItem = (itemId: string) =>
  api.del<CartResponse>(`/cart/items/${itemId}`);
