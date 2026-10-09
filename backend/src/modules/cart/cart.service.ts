import { Prisma } from "@prisma/client";

import { prisma } from "../../database/prisma.js";
import { AppError } from "../../shared/errors/AppError.js";
import { getActiveCustomerDiscounts, mergeVariantDiscount } from "../../shared/customerDiscounts.js";

import { AddCartItemInput, UpdateCartItemInput } from "./cart.validation.js";

const CART_INCLUDE = {
  items: {
    include: {
      variant: {
        include: {
          product: {
            include: {
              images: { where: { isPrimary: true }, take: 1 },
            },
          },
        },
      },
    },
    orderBy: { createdAt: "asc" as const },
  },
} satisfies Prisma.CartInclude;

const getOrCreateCart = async (userId: string) => {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (cart) return cart;
  return prisma.cart.create({ data: { userId } });
};

export const getCart = async (userId: string) => {
  const cart = await getOrCreateCart(userId);
  const full = await prisma.cart.findUniqueOrThrow({
    where: { id: cart.id },
    include: CART_INCLUDE,
  });

  // Same VIP-pricing merge as the product listing/detail endpoints — the
  // mini-cart and cart page both read price straight off item.variant, so
  // baking it in here is enough for both to show the right rate.
  const overrides = await getActiveCustomerDiscounts(
    userId,
    full.items.map((i) => i.variantId)
  );
  if (overrides.size === 0) return full;

  return {
    ...full,
    items: full.items.map((i) => ({ ...i, variant: mergeVariantDiscount(i.variant, overrides) })),
  };
};

export const addItem = async (userId: string, data: AddCartItemInput) => {
  const variant = await prisma.productVariant.findUnique({
    where: { id: data.variantId },
    include: { product: { select: { name: true, enquiryOnly: true } } },
  });

  if (!variant || !variant.isActive) {
    throw new AppError("Product size not found", 404, "VARIANT_NOT_FOUND");
  }

  // Caught here as well as at checkout so the customer is told immediately,
  // rather than filling a cart that will be rejected at the last step.
  if (variant.product.enquiryOnly) {
    throw new AppError(
      `"${variant.product.name}" is sold on request — please ask for a quote`,
      409,
      "ENQUIRY_ONLY"
    );
  }

  const cart = await getOrCreateCart(userId);

  const existing = await prisma.cartItem.findUnique({
    where: {
      cartId_variantId: { cartId: cart.id, variantId: data.variantId },
    },
  });

  const desiredQuantity = (existing?.quantity ?? 0) + data.quantity;

  if (desiredQuantity > variant.stock) {
    throw new AppError(
      `Only ${variant.stock} in stock`,
      409,
      "INSUFFICIENT_STOCK"
    );
  }

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: desiredQuantity },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        variantId: data.variantId,
        quantity: data.quantity,
      },
    });
  }

  return getCart(userId);
};

const getOwnedCartItemOr404 = async (userId: string, itemId: string) => {
  const item = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: { cart: true, variant: true },
  });

  if (!item || item.cart.userId !== userId) {
    throw new AppError("Cart item not found", 404, "CART_ITEM_NOT_FOUND");
  }

  return item;
};

export const updateItem = async (
  userId: string,
  itemId: string,
  data: UpdateCartItemInput
) => {
  const item = await getOwnedCartItemOr404(userId, itemId);

  if (data.quantity > item.variant.stock) {
    throw new AppError(
      `Only ${item.variant.stock} in stock`,
      409,
      "INSUFFICIENT_STOCK"
    );
  }

  await prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity: data.quantity },
  });

  return getCart(userId);
};

export const removeItem = async (userId: string, itemId: string) => {
  await getOwnedCartItemOr404(userId, itemId);
  await prisma.cartItem.delete({ where: { id: itemId } });
  return getCart(userId);
};

export const clearCart = async (cartId: string) => {
  await prisma.cartItem.deleteMany({ where: { cartId } });
};
