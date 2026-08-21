import { z } from "zod";

export const addCartItemSchema = z.object({
  variantId: z.string().uuid("Invalid variant"),
  quantity: z.coerce.number().int().positive("Quantity must be at least 1"),
});

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().positive("Quantity must be at least 1"),
});

export type AddCartItemInput = z.infer<typeof addCartItemSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
