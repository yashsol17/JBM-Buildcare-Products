import { OrderStatus, Prisma } from "@prisma/client";

import { prisma } from "../../database/prisma.js";
import { AppError } from "../../shared/errors/AppError.js";
import {
  recordStockMovement,
  StockActor,
} from "../../shared/stock/stockMovement.js";
import { createNotification } from "../notifications/notifications.service.js";
import { getEffectivePrice } from "../../shared/pricing.js";
import { getActiveCustomerDiscounts } from "../../shared/customerDiscounts.js";
import { sendPushToUsers } from "../../shared/push/expo.js";
import { ORDER_STATUS_LABELS } from "./orders.constants.js";

import {
  CheckoutInput,
  ListOrdersQuery,
  UpdateOrderItemBatchesInput,
  UpdateOrderShippingInput,
  UpdateOrderStatusInput,
} from "./orders.validation.js";

const ORDER_INCLUDE = {
  items: {
    include: {
      // Current availability, so the frontend can flag items that are no
      // longer purchasable (e.g. before a Buy Again attempt) — separate
      // from the item's own snapshot fields, which stay frozen at order time.
      variant: { select: { id: true, stock: true, isActive: true } },
    },
  },
  user: {
    select: { id: true, firstName: true, lastName: true, email: true },
  },
  payments: {
    orderBy: { createdAt: "asc" as const },
  },
} satisfies Prisma.OrderInclude;

const SELF_CANCELLABLE_STATUSES: OrderStatus[] = [
  OrderStatus.PENDING_PAYMENT,
  OrderStatus.CONFIRMED,
];

const FINALIZED_STATUSES: OrderStatus[] = [
  OrderStatus.DELIVERED,
  OrderStatus.CANCELLED,
];

/** Staff may cancel from any status that isn't already finalized. */
const STAFF_CANCELLABLE_STATUSES: OrderStatus[] = Object.values(
  OrderStatus
).filter((status) => !FINALIZED_STATUSES.includes(status));

const generateOrderNumber = async (): Promise<string> => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");

  let orderNumber = "";
  let unique = false;

  while (!unique) {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    orderNumber = `JBM-${datePart}-${suffix}`;
    const existing = await prisma.order.findUnique({ where: { orderNumber } });
    unique = !existing;
  }

  return orderNumber;
};

/* ===========================================================
   CHECKOUT
=========================================================== */

export const checkout = async (userId: string, data: CheckoutInput) => {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: { items: true },
  });

  if (!cart || cart.items.length === 0) {
    throw new AppError("Your cart is empty", 400, "CART_EMPTY");
  }

  let shipping: {
    addressId: string | null;
    shippingName: string;
    shippingPhone: string;
    shippingLine1: string;
    shippingLine2: string | null;
    shippingCity: string;
    shippingState: string;
    shippingPostalCode: string;
    shippingCountry: string;
    shippingLatitude: number | null;
    shippingLongitude: number | null;
  };

  if (data.addressId) {
    const address = await prisma.address.findUnique({
      where: { id: data.addressId },
    });

    if (!address || address.userId !== userId) {
      throw new AppError("Address not found", 404, "ADDRESS_NOT_FOUND");
    }

    shipping = {
      addressId: address.id,
      shippingName: address.fullName,
      shippingPhone: address.phone,
      shippingLine1: address.line1,
      shippingLine2: address.line2,
      shippingCity: address.city,
      shippingState: address.state,
      shippingPostalCode: address.postalCode,
      shippingCountry: address.country,
      shippingLatitude: address.latitude,
      shippingLongitude: address.longitude,
    };
  } else if (data.newAddress) {
    let addressId: string | null = null;

    if (data.newAddress.saveAddress) {
      const isFirst =
        (await prisma.address.count({ where: { userId } })) === 0;

      const saved = await prisma.address.create({
        data: {
          userId,
          label: data.newAddress.label,
          fullName: data.newAddress.fullName,
          phone: data.newAddress.phone,
          line1: data.newAddress.line1,
          line2: data.newAddress.line2,
          city: data.newAddress.city,
          state: data.newAddress.state,
          postalCode: data.newAddress.postalCode,
          country: data.newAddress.country ?? "India",
          isDefault: isFirst,
          latitude: data.newAddress.latitude,
          longitude: data.newAddress.longitude,
        },
      });

      addressId = saved.id;
    }

    shipping = {
      addressId,
      shippingName: data.newAddress.fullName,
      shippingPhone: data.newAddress.phone,
      shippingLine1: data.newAddress.line1,
      shippingLine2: data.newAddress.line2 ?? null,
      shippingCity: data.newAddress.city,
      shippingState: data.newAddress.state,
      shippingPostalCode: data.newAddress.postalCode,
      shippingCountry: data.newAddress.country ?? "India",
      shippingLatitude: data.newAddress.latitude ?? null,
      shippingLongitude: data.newAddress.longitude ?? null,
    };
  } else {
    throw new AppError("Provide a shipping address", 400, "ADDRESS_REQUIRED");
  }

  const orderNumber = await generateOrderNumber();

  // Resolved once, outside the transaction, against the cart's own
  // (server-trusted) variant ids — never from anything the client sent, same
  // as the stock/price checks below. Re-fetched here rather than reused from
  // CartService.getCart because the loop below re-reads each variant fresh
  // for its own stock-locking reasons anyway.
  const customerDiscounts = await getActiveCustomerDiscounts(
    userId,
    cart.items.map((i) => i.variantId)
  );

  return prisma.$transaction(async (tx) => {
    const orderItemsData: Prisma.OrderItemCreateManyOrderInput[] = [];
    let total = new Prisma.Decimal(0);

    for (const cartItem of cart.items) {
      const variant = await tx.productVariant.findUnique({
        where: { id: cartItem.variantId },
        include: { product: true },
      });

      if (!variant || !variant.isActive) {
        throw new AppError(
          `"${variant?.product.name ?? "An item"}" is no longer available`,
          409,
          "ITEM_UNAVAILABLE"
        );
      }

      // Quote-only lines can never become an order. The storefront already
      // hides Add to Cart for these, but the rate is either unset or a range
      // that has to be agreed per order — so letting one through here would
      // bill the customer a placeholder figure. Checked against the database,
      // not against anything the client sent.
      if (variant.product.enquiryOnly) {
        throw new AppError(
          `"${variant.product.name}" is sold on request — please ask for a quote`,
          409,
          "ENQUIRY_ONLY"
        );
      }

      // The stock check lives in the WHERE clause rather than in JS: the row
      // read above is not locked, so two simultaneous checkouts would both see
      // enough stock and both decrement, overselling and driving stock
      // negative. Postgres evaluates this condition while holding the row
      // lock, so only as many buyers as there is stock for can succeed.
      const claimed = await tx.productVariant.updateMany({
        where: { id: variant.id, stock: { gte: cartItem.quantity } },
        data: { stock: { decrement: cartItem.quantity } },
      });

      if (claimed.count === 0) {
        throw new AppError(
          `"${variant.product.name}" no longer has enough stock`,
          409,
          "INSUFFICIENT_STOCK"
        );
      }

      // Re-read so the audit trail records what the stock actually went from
      // and to, rather than the possibly-stale figure read before the claim.
      const claimedVariant = await tx.productVariant.findUniqueOrThrow({
        where: { id: variant.id },
        select: { stock: true },
      });

      await recordStockMovement({
        db: tx,
        variant,
        productName: variant.product.name,
        previousStock: claimedVariant.stock + cartItem.quantity,
        newStock: claimedVariant.stock,
        reason: "ORDER_PLACED",
        note: orderNumber,
        actor: null,
      });

      // Discounted rate, not the list price — this is what the customer
      // actually agreed to pay when they saw it on the product page. A VIP
      // assignment for this customer+variant replaces the storewide discount
      // entirely, matching what they were shown in the cart.
      const customerOverride = customerDiscounts.get(variant.id);
      const unitPrice = customerOverride
        ? getEffectivePrice(variant.price, customerOverride.discountPercent, customerOverride.discountAmount)
        : getEffectivePrice(variant.price, variant.discountPercent, variant.discountAmount);
      const lineTotal = unitPrice.mul(cartItem.quantity);
      total = total.add(lineTotal);

      orderItemsData.push({
        variantId: variant.id,
        productName: variant.product.name,
        variantLabel: `${variant.value} ${variant.unit}`,
        sku: variant.sku,
        hsnCode: variant.product.hsnCode,
        unitPrice,
        quantity: cartItem.quantity,
        lineTotal,
      });
    }

    const order = await tx.order.create({
      data: {
        orderNumber,
        userId,
        total,
        notes: data.notes,
        ...shipping,
        items: { createMany: { data: orderItemsData } },
      },
      include: ORDER_INCLUDE,
    });

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return order;
  });
};

/* ===========================================================
   LIST / GET
=========================================================== */

export const listOrders = async (
  userId: string,
  isStaff: boolean,
  query: ListOrdersQuery
) => {
  const where: Prisma.OrderWhereInput = {
    ...(isStaff ? {} : { userId }),
    ...(query.status ? { status: query.status as OrderStatus } : {}),
    ...(query.search
      ? { orderNumber: { contains: query.search, mode: "insensitive" } }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: ORDER_INCLUDE,
      orderBy: { createdAt: "desc" },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
    prisma.order.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
};

export const getOrderById = async (
  userId: string,
  isStaff: boolean,
  id: string
) => {
  const order = await prisma.order.findUnique({
    where: { id },
    include: ORDER_INCLUDE,
  });

  if (!order || (!isStaff && order.userId !== userId)) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  return order;
};

/* ===========================================================
   CANCEL / STATUS UPDATE
=========================================================== */

const restoreStockAndCancel = async (
  order: {
    id: string;
    orderNumber: string;
    items: { variantId: string | null; quantity: number }[];
  },
  /** Null when the customer cancelled their own order. */
  actor: StockActor | null,
  /**
   * Statuses the order may legitimately be cancelled from. Used as a guard on
   * the status transition itself, so that two cancel requests arriving at once
   * (a double-clicked button, a retried call) cannot both restock the same
   * order and inflate stock.
   */
  cancellableFrom: OrderStatus[]
) => {
  return prisma.$transaction(async (tx) => {
    // Claim the cancellation before touching stock. Only one caller can move
    // the order out of a cancellable status, and only that caller restocks.
    const claimed = await tx.order.updateMany({
      where: { id: order.id, status: { in: cancellableFrom } },
      data: { status: OrderStatus.CANCELLED },
    });

    if (claimed.count === 0) {
      throw new AppError(
        "This order has already been cancelled",
        409,
        "ALREADY_CANCELLED"
      );
    }

    for (const item of order.items) {
      if (!item.variantId) continue;

      const variant = await tx.productVariant.update({
        where: { id: item.variantId },
        data: { stock: { increment: item.quantity } },
        include: { product: { select: { name: true } } },
      });

      await recordStockMovement({
        db: tx,
        variant,
        productName: variant.product.name,
        previousStock: variant.stock - item.quantity,
        newStock: variant.stock,
        reason: "ORDER_CANCELLED",
        note: order.orderNumber,
        actor,
      });
    }

    return tx.order.findUniqueOrThrow({
      where: { id: order.id },
      include: ORDER_INCLUDE,
    });
  });
};

export const cancelOwnOrder = async (userId: string, id: string) => {
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order || order.userId !== userId) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  if (!SELF_CANCELLABLE_STATUSES.includes(order.status)) {
    throw new AppError(
      "This order can no longer be cancelled. Contact us for help.",
      400,
      "CANNOT_CANCEL"
    );
  }

  return restoreStockAndCancel(order, null, SELF_CANCELLABLE_STATUSES);
};

export const updateOrderStatus = async (
  id: string,
  data: UpdateOrderStatusInput,
  actor: StockActor
) => {
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  if (FINALIZED_STATUSES.includes(order.status)) {
    throw new AppError(
      `Order is already ${order.status.toLowerCase()} and cannot be changed`,
      400,
      "ORDER_FINALIZED"
    );
  }

  const updated =
    data.status === OrderStatus.CANCELLED
      ? await restoreStockAndCancel(order, actor, STAFF_CANCELLABLE_STATUSES)
      : await prisma.order.update({
          where: { id },
          data: {
            status: data.status,
            ...(data.status === OrderStatus.DELIVERED
              ? { deliveredAt: new Date() }
              : {}),
          },
          include: ORDER_INCLUDE,
        });

  const statusTitle = `Order ${ORDER_STATUS_LABELS[data.status]}`;
  const statusMessage = `Your order ${updated.orderNumber} is now ${ORDER_STATUS_LABELS[data.status].toLowerCase()}.`;

  try {
    await createNotification({
      userId: order.userId,
      type: "ORDER_STATUS",
      title: statusTitle,
      message: statusMessage,
      link: `/orders/${order.id}`,
    });
  } catch (err) {
    console.error("Failed to create order-status notification:", err);
  }

  // The in-app bell above only surfaces while the customer has the site
  // open — a real push is what actually reaches them on their phone when
  // staff mark an order processing/shipped/delivered, mirroring how staff
  // themselves get pushed the moment a new order comes in (see
  // notifyStaffOfPaidOrder in payments.service.ts).
  await sendPushToUsers([order.userId], {
    title: statusTitle,
    body: statusMessage,
    link: `/orders/${order.id}`,
  });

  return updated;
};

/* ===========================================================
   EDIT SHIPPING / NOTES (staff only, before an order ships/finalizes)
=========================================================== */

export const updateOrderShipping = async (
  id: string,
  data: UpdateOrderShippingInput
) => {
  const order = await prisma.order.findUnique({ where: { id } });

  if (!order) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  if (FINALIZED_STATUSES.includes(order.status)) {
    throw new AppError(
      `Order is already ${order.status.toLowerCase()} and cannot be edited`,
      400,
      "ORDER_FINALIZED"
    );
  }

  return prisma.order.update({
    where: { id },
    data,
    include: ORDER_INCLUDE,
  });
};

/* ===========================================================
   BATCH NUMBERS (staff only — printed into the invoice QR code)
=========================================================== */

export const updateOrderItemBatches = async (
  orderId: string,
  data: UpdateOrderItemBatchesInput
) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });

  if (!order) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  const validItemIds = new Set(order.items.map((item) => item.id));
  const unknownId = data.items.find((item) => !validItemIds.has(item.itemId));

  if (unknownId) {
    throw new AppError(
      "One of these items doesn't belong to this order",
      400,
      "ITEM_NOT_IN_ORDER"
    );
  }

  await prisma.$transaction(
    data.items.map((item) =>
      prisma.orderItem.update({
        where: { id: item.itemId },
        data: { batchNumber: item.batchNumber || null },
      })
    )
  );

  return prisma.order.findUniqueOrThrow({
    where: { id: orderId },
    include: ORDER_INCLUDE,
  });
};

/* ===========================================================
   BUY AGAIN
=========================================================== */

interface BuyAgainResult {
  added: { productName: string; quantity: number }[];
  skipped: { productName: string; reason: string }[];
}

export const buyAgain = async (
  userId: string,
  orderId: string
): Promise<BuyAgainResult> => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });

  if (!order || order.userId !== userId) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  const cart =
    (await prisma.cart.findUnique({ where: { userId } })) ??
    (await prisma.cart.create({ data: { userId } }));

  const result: BuyAgainResult = { added: [], skipped: [] };

  for (const item of order.items) {
    if (!item.variantId) {
      result.skipped.push({
        productName: item.productName,
        reason: "No longer available",
      });
      continue;
    }

    const variant = await prisma.productVariant.findUnique({
      where: { id: item.variantId },
    });

    if (!variant || !variant.isActive) {
      result.skipped.push({
        productName: item.productName,
        reason: "No longer available",
      });
      continue;
    }

    const existingCartItem = await prisma.cartItem.findUnique({
      where: {
        cartId_variantId: { cartId: cart.id, variantId: variant.id },
      },
    });

    const desiredQuantity = (existingCartItem?.quantity ?? 0) + item.quantity;

    if (desiredQuantity > variant.stock) {
      if (variant.stock <= (existingCartItem?.quantity ?? 0)) {
        result.skipped.push({
          productName: item.productName,
          reason: "Out of stock",
        });
        continue;
      }

      // Add as much as is available
      await prisma.cartItem.upsert({
        where: {
          cartId_variantId: { cartId: cart.id, variantId: variant.id },
        },
        update: { quantity: variant.stock },
        create: { cartId: cart.id, variantId: variant.id, quantity: variant.stock },
      });

      result.added.push({
        productName: item.productName,
        quantity: variant.stock - (existingCartItem?.quantity ?? 0),
      });
      result.skipped.push({
        productName: item.productName,
        reason: `Only ${variant.stock} in stock — added what's available`,
      });
      continue;
    }

    if (existingCartItem) {
      await prisma.cartItem.update({
        where: { id: existingCartItem.id },
        data: { quantity: desiredQuantity },
      });
    } else {
      await prisma.cartItem.create({
        data: { cartId: cart.id, variantId: variant.id, quantity: item.quantity },
      });
    }

    result.added.push({ productName: item.productName, quantity: item.quantity });
  }

  return result;
};
