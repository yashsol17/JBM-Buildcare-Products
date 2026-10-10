import { CrmActivityAction, OrderStatus, Prisma } from "@prisma/client";

import { prisma } from "../../database/prisma.js";
import { AppError } from "../../shared/errors/AppError.js";
import { sendEmail } from "../../shared/email/resend.client.js";
import { cartReminderEmail, reviewRequestEmail } from "../../shared/email/templates.js";
import { recordCrmActivity, CrmActor } from "../../shared/crm/crmActivity.js";
import { config } from "../../config/env.js";
import {
  ABANDONED_CART_HOURS,
  CART_REMINDER_COOLDOWN_HOURS,
  REVIEW_REQUEST_DELAY_DAYS,
  VIP_MIN_LIFETIME_SPEND,
  AT_RISK_DAYS_SINCE_LAST_ORDER,
} from "../../constants/crm.constants.js";
import { PRODUCT_INCLUDE } from "../products/products.service.js";
import { listReviewsForUser } from "../reviews/reviews.service.js";

import { CreateCustomerDiscountInput, CustomerSegment, ListCustomersQuery } from "./crm.validation.js";

// Orders in these statuses represent an actual completed/in-flight sale —
// matches the definition reports.service.ts uses for revenue.
const COUNTED_STATUSES: OrderStatus[] = [
  OrderStatus.CONFIRMED,
  OrderStatus.PROCESSING,
  OrderStatus.SHIPPED,
  OrderStatus.DELIVERED,
];

const atRiskCutoff = () =>
  new Date(Date.now() - AT_RISK_DAYS_SINCE_LAST_ORDER * 24 * 60 * 60 * 1000);

interface CustomerStatsRow {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  total_orders: number;
  total_spend: Prisma.Decimal;
  last_order_at: Date | null;
  vip_override: boolean | null;
}

/**
 * Rule-based segmentation (not ML) — see crm.constants.ts for the thresholds
 * and the priority order they're evaluated in. A staff-set override on the
 * customer takes precedence over the spend rule in both directions: true
 * pins VIP on regardless of spend, false keeps a big-spend customer out of
 * VIP. Every other segment stays fully automatic — the override only ever
 * touches the VIP line.
 */
const classifySegment = (
  row: {
    total_orders: number;
    total_spend: Prisma.Decimal | number;
    last_order_at: Date | null;
    vip_override?: boolean | null;
  },
  cutoff: Date
): CustomerSegment => {
  if (row.total_orders === 0) return "NO_ORDERS";
  if (row.vip_override === true) return "VIP";
  if (row.vip_override !== false && Number(row.total_spend) >= VIP_MIN_LIFETIME_SPEND) {
    return "VIP";
  }
  if (row.last_order_at && row.last_order_at < cutoff) return "AT_RISK";
  if (row.total_orders === 1) return "NEW";
  return "REGULAR";
};

const getAllCustomerStats = async (): Promise<CustomerStatsRow[]> => {
  return prisma.$queryRaw<CustomerStatsRow[]>`
    SELECT
      u.id,
      u."firstName" AS "firstName",
      u."lastName" AS "lastName",
      u.email,
      u.phone,
      u."vipOverride" AS vip_override,
      COUNT(o.id)::int AS total_orders,
      COALESCE(SUM(o.total), 0) AS total_spend,
      MAX(o."createdAt") AS last_order_at
    FROM users u
    LEFT JOIN orders o
      ON o."userId" = u.id
      AND o.status IN ('CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED')
    WHERE u.role = 'USER' AND u."deletedAt" IS NULL
    GROUP BY u.id
  `;
};

/* ===========================================================
   CUSTOMER INTELLIGENCE
=========================================================== */

export const listCustomers = async (query: ListCustomersQuery) => {
  const cutoff = atRiskCutoff();
  const rows = await getAllCustomerStats();

  let profiles = rows.map((row) => ({
    id: row.id,
    firstName: row.firstName,
    lastName: row.lastName,
    email: row.email,
    phone: row.phone,
    totalOrders: row.total_orders,
    totalSpend: row.total_spend,
    avgOrderValue:
      row.total_orders > 0
        ? new Prisma.Decimal(row.total_spend).div(row.total_orders)
        : new Prisma.Decimal(0),
    lastOrderAt: row.last_order_at,
    segment: classifySegment(row, cutoff),
    vipOverride: row.vip_override,
  }));

  if (query.segment) {
    profiles = profiles.filter((p) => p.segment === query.segment);
  }

  if (query.search) {
    const term = query.search.toLowerCase();
    profiles = profiles.filter(
      (p) =>
        `${p.firstName} ${p.lastName}`.toLowerCase().includes(term) ||
        p.email.toLowerCase().includes(term)
    );
  }

  profiles.sort((a, b) => Number(b.totalSpend) - Number(a.totalSpend));

  const total = profiles.length;
  const start = (query.page - 1) * query.limit;

  return {
    items: profiles.slice(start, start + query.limit),
    total,
    page: query.page,
    limit: query.limit,
  };
};

export const getCustomerProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      role: true,
      createdAt: true,
      vipOverride: true,
    },
  });

  if (!user || user.role !== "USER") {
    throw new AppError("Customer not found", 404, "CUSTOMER_NOT_FOUND");
  }

  const orders = await prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      orderNumber: true,
      status: true,
      total: true,
      createdAt: true,
      deliveredAt: true,
    },
  });

  const countedOrders = orders.filter((o) => COUNTED_STATUSES.includes(o.status));
  const totalSpend = countedOrders.reduce(
    (sum, o) => sum.add(o.total),
    new Prisma.Decimal(0)
  );
  const totalOrders = countedOrders.length;
  const lastOrderAt = countedOrders[0]?.createdAt ?? null;

  const reviews = await listReviewsForUser(userId);
  const discounts = await listCustomerDiscounts(userId);

  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
    customerSince: user.createdAt,
    totalOrders,
    totalSpend,
    avgOrderValue: totalOrders > 0 ? totalSpend.div(totalOrders) : new Prisma.Decimal(0),
    lastOrderAt,
    segment: classifySegment(
      {
        total_orders: totalOrders,
        total_spend: totalSpend,
        last_order_at: lastOrderAt,
        vip_override: user.vipOverride,
      },
      atRiskCutoff()
    ),
    vipOverride: user.vipOverride,
    orders,
    reviews,
    discounts,
  };
};

/**
 * Staff sets, or clears, the manual VIP flag on a customer. null restores
 * fully automatic segmentation.
 */
export const setVipOverride = async (userId: string, vipOverride: boolean | null) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true },
  });

  if (!user || user.role !== "USER") {
    throw new AppError("Customer not found", 404, "CUSTOMER_NOT_FOUND");
  }

  await prisma.user.update({ where: { id: userId }, data: { vipOverride } });

  return getCustomerProfile(userId);
};

/* ===========================================================
   VIP PRODUCT DISCOUNTS
=========================================================== */

const CUSTOMER_DISCOUNT_INCLUDE = {
  variant: {
    select: {
      id: true,
      unit: true,
      value: true,
      grade: true,
      price: true,
      product: { select: { id: true, name: true } },
    },
  },
} satisfies Prisma.CustomerDiscountInclude;

export const listCustomerDiscounts = async (customerId: string) => {
  return prisma.customerDiscount.findMany({
    where: { customerId },
    include: CUSTOMER_DISCOUNT_INCLUDE,
    orderBy: { createdAt: "desc" },
  });
};

export const addCustomerDiscount = async (
  customerId: string,
  data: CreateCustomerDiscountInput,
  actorId: string
) => {
  const customer = await prisma.user.findUnique({
    where: { id: customerId },
    select: { id: true, role: true },
  });
  if (!customer || customer.role !== "USER") {
    throw new AppError("Customer not found", 404, "CUSTOMER_NOT_FOUND");
  }

  const variant = await prisma.productVariant.findUnique({
    where: { id: data.variantId },
    include: { product: { select: { enquiryOnly: true, name: true } } },
  });
  if (!variant) {
    throw new AppError("Product size not found", 404, "VARIANT_NOT_FOUND");
  }
  // A VIP discount on a quote-only or ranged item would never actually be
  // read — neither checkout nor the price-range display consult discount
  // fields for these — so this is rejected up front rather than silently
  // doing nothing once saved.
  if (variant.product.enquiryOnly || variant.priceMax) {
    throw new AppError(
      `"${variant.product.name}" is sold on request and has no fixed rate to discount from`,
      409,
      "ENQUIRY_ONLY"
    );
  }
  if (data.discountAmount && data.discountAmount > Number(variant.price)) {
    throw new AppError("Discount amount cannot exceed the price", 400, "DISCOUNT_EXCEEDS_PRICE");
  }

  await prisma.customerDiscount.upsert({
    where: { customerId_variantId: { customerId, variantId: data.variantId } },
    create: {
      customerId,
      variantId: data.variantId,
      discountPercent: data.discountPercent ?? null,
      discountAmount: data.discountAmount ?? null,
      createdById: actorId,
    },
    update: {
      discountPercent: data.discountPercent ?? null,
      discountAmount: data.discountAmount ?? null,
      createdById: actorId,
    },
  });

  return listCustomerDiscounts(customerId);
};

export const removeCustomerDiscount = async (customerId: string, discountId: string) => {
  const discount = await prisma.customerDiscount.findUnique({ where: { id: discountId } });
  if (!discount || discount.customerId !== customerId) {
    throw new AppError("Discount not found", 404, "DISCOUNT_NOT_FOUND");
  }

  await prisma.customerDiscount.delete({ where: { id: discountId } });

  return listCustomerDiscounts(customerId);
};

/* ===========================================================
   ABANDONED CART RECOVERY
=========================================================== */

export const listAbandonedCarts = async () => {
  const abandonedCutoff = new Date(Date.now() - ABANDONED_CART_HOURS * 60 * 60 * 1000);
  const cooldownCutoff = new Date(
    Date.now() - CART_REMINDER_COOLDOWN_HOURS * 60 * 60 * 1000
  );

  const carts = await prisma.cart.findMany({
    where: { updatedAt: { lt: abandonedCutoff }, items: { some: {} } },
    include: {
      user: { select: { id: true, firstName: true, lastName: true, email: true } },
      items: {
        include: { variant: { include: { product: { select: { name: true } } } } },
      },
    },
    orderBy: { updatedAt: "asc" },
  });

  return carts.map((cart) => ({
    id: cart.id,
    user: cart.user,
    updatedAt: cart.updatedAt,
    reminderSentAt: cart.reminderSentAt,
    /** How many of the 3 automated reminders (CART_REMINDER_SCHEDULE_HOURS)
     *  have gone out for this abandonment — purely informational, so staff
     *  can see what the automation already did before manually sending one. */
    reminderCount: cart.reminderCount,
    canSendReminder: !cart.reminderSentAt || cart.reminderSentAt < cooldownCutoff,
    itemCount: cart.items.length,
    estimatedValue: cart.items.reduce(
      (sum, i) => sum.add(new Prisma.Decimal(i.variant.price).mul(i.quantity)),
      new Prisma.Decimal(0)
    ),
    items: cart.items.map((i) => ({
      productName: i.variant.product.name,
      variantLabel: `${i.variant.value} ${i.variant.unit}`,
      quantity: i.quantity,
    })),
  }));
};

type ReminderCart = {
  id: string;
  user: { id: string; firstName: string; lastName: string; email: string };
  items: { quantity: number; variant: { value: number; unit: string; product: { name: string } } }[];
};

/**
 * The actual send: builds and emails the reminder, advances reminderCount
 * (shared by the manual button and the automated schedule — see
 * jobs/cartReminders.ts — so neither path loses track of how many of the 3
 * have gone out), and logs it. Callers are responsible for deciding whether
 * this cart is actually due (cooldown check for the manual path, the
 * schedule for the automated one).
 */
export const dispatchCartReminder = async (cart: ReminderCart, actor: CrmActor) => {
  const reminder = cartReminderEmail({
    firstName: cart.user.firstName,
    items: cart.items.map((i) => ({
      productName: i.variant.product.name,
      variantLabel: `${i.variant.value} ${i.variant.unit}`,
      quantity: i.quantity,
    })),
    cartUrl: `${config.frontend.url}/cart`,
  });

  await sendEmail({
    to: cart.user.email,
    subject: "Your saved cart at JBM Buildcare Products",
    html: reminder.html,
    text: reminder.text,
    // Lets the customer answer straight to a real inbox; mail that invites
    // and gets replies is treated as a conversation, not a campaign.
    replyTo: config.email.contact,
  });

  await prisma.cart.update({
    where: { id: cart.id },
    data: { reminderSentAt: new Date(), reminderCount: { increment: 1 } },
  });

  await recordCrmActivity({
    action: CrmActivityAction.CART_REMINDER_SENT,
    actor,
    customer: {
      id: cart.user.id,
      name: `${cart.user.firstName} ${cart.user.lastName}`,
      email: cart.user.email,
    },
    targetId: cart.id,
    note: `${cart.items.length} item(s)`,
  });
};

export const sendCartReminder = async (cartId: string, actor: CrmActor) => {
  const cart = await prisma.cart.findUnique({
    where: { id: cartId },
    include: {
      user: { select: { id: true, firstName: true, lastName: true, email: true } },
      items: {
        include: { variant: { include: { product: { select: { name: true } } } } },
      },
    },
  });

  if (!cart) throw new AppError("Cart not found", 404, "CART_NOT_FOUND");
  if (cart.items.length === 0) {
    throw new AppError("This cart is empty", 400, "CART_EMPTY");
  }

  const cooldownCutoff = new Date(
    Date.now() - CART_REMINDER_COOLDOWN_HOURS * 60 * 60 * 1000
  );
  if (cart.reminderSentAt && cart.reminderSentAt > cooldownCutoff) {
    throw new AppError(
      `A reminder was already sent for this cart within the last ${CART_REMINDER_COOLDOWN_HOURS} hours`,
      400,
      "REMINDER_COOLDOWN"
    );
  }

  await dispatchCartReminder(cart, actor);
};

/* ===========================================================
   POST-PURCHASE AUTOMATION
=========================================================== */

export const listPendingReviewRequests = async () => {
  const reviewCutoff = new Date(
    Date.now() - REVIEW_REQUEST_DELAY_DAYS * 24 * 60 * 60 * 1000
  );

  const orders = await prisma.order.findMany({
    where: {
      status: OrderStatus.DELIVERED,
      deliveredAt: { lte: reviewCutoff },
      reviewRequestSentAt: null,
    },
    include: {
      user: { select: { id: true, firstName: true, lastName: true, email: true } },
    },
    orderBy: { deliveredAt: "asc" },
  });

  return orders.map((o) => ({
    orderId: o.id,
    orderNumber: o.orderNumber,
    deliveredAt: o.deliveredAt,
    total: o.total,
    user: o.user,
  }));
};

export const sendReviewRequest = async (orderId: string, actor: CrmActor) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      user: { select: { id: true, firstName: true, lastName: true, email: true } },
    },
  });

  if (!order) throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  if (order.status !== OrderStatus.DELIVERED) {
    throw new AppError(
      "Only delivered orders can get a review request",
      400,
      "ORDER_NOT_DELIVERED"
    );
  }
  if (order.reviewRequestSentAt) {
    throw new AppError(
      "A review request was already sent for this order",
      400,
      "REVIEW_REQUEST_ALREADY_SENT"
    );
  }

  await sendEmail({
    to: order.user.email,
    subject: `How was your order ${order.orderNumber}?`,
    html: reviewRequestEmail({
      firstName: order.user.firstName,
      orderNumber: order.orderNumber,
      reviewUrl: `${config.frontend.url}/thank-you/${order.id}`,
    }),
  });

  await prisma.order.update({
    where: { id: orderId },
    data: { reviewRequestSentAt: new Date() },
  });

  await recordCrmActivity({
    action: CrmActivityAction.REVIEW_REQUEST_SENT,
    actor,
    customer: {
      id: order.user.id,
      name: `${order.user.firstName} ${order.user.lastName}`,
      email: order.user.email,
    },
    targetId: order.id,
    note: order.orderNumber,
  });
};

/* ===========================================================
   CROSS-SELL ("frequently bought together" — public, storefront-facing)
=========================================================== */

export const getCrossSellProducts = async (productId: string, limit: number) => {
  const rows = await prisma.$queryRaw<{ productId: string; coCount: bigint }[]>`
    SELECT pv2."productId" AS "productId", COUNT(DISTINCT oi1."orderId")::bigint AS "coCount"
    FROM order_items oi1
    JOIN product_variants pv1 ON pv1.id = oi1."variantId"
    JOIN order_items oi2 ON oi2."orderId" = oi1."orderId" AND oi2.id != oi1.id
    JOIN product_variants pv2 ON pv2.id = oi2."variantId"
    WHERE pv1."productId" = ${productId} AND pv2."productId" != ${productId}
    GROUP BY pv2."productId"
    ORDER BY "coCount" DESC
    LIMIT ${limit}
  `;

  if (rows.length === 0) return [];

  const ids = rows.map((r) => r.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: ids }, deletedAt: null, status: "ACTIVE" },
    include: PRODUCT_INCLUDE,
  });
  const productMap = new Map(products.map((p) => [p.id, p]));

  // Raw query result order carries the ranking; findMany with `in` doesn't
  // preserve it, so re-order against the ranked id list.
  return ids
    .map((id) => productMap.get(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
};

/* ===========================================================
   ADMIN MONITORING
=========================================================== */

export const getOverview = async () => {
  const cutoff = atRiskCutoff();
  const abandonedCutoff = new Date(Date.now() - ABANDONED_CART_HOURS * 60 * 60 * 1000);
  const reviewCutoff = new Date(
    Date.now() - REVIEW_REQUEST_DELAY_DAYS * 24 * 60 * 60 * 1000
  );
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [customerRows, abandonedCarts, pendingReviewCount, activityThisWeek] =
    await Promise.all([
      getAllCustomerStats(),
      prisma.cart.findMany({
        where: { updatedAt: { lt: abandonedCutoff }, items: { some: {} } },
        include: { items: { include: { variant: { select: { price: true } } } } },
      }),
      prisma.order.count({
        where: {
          status: OrderStatus.DELIVERED,
          deliveredAt: { lte: reviewCutoff },
          reviewRequestSentAt: null,
        },
      }),
      prisma.crmActivityLog.groupBy({
        by: ["action"],
        where: { createdAt: { gte: weekAgo } },
        _count: true,
      }),
    ]);

  const segmentCounts: Record<CustomerSegment, number> = {
    VIP: 0,
    AT_RISK: 0,
    NEW: 0,
    REGULAR: 0,
    NO_ORDERS: 0,
  };
  for (const row of customerRows) {
    segmentCounts[classifySegment(row, cutoff)]++;
  }

  const abandonedCartValue = abandonedCarts.reduce(
    (sum, cart) =>
      sum.add(
        cart.items.reduce(
          (s, i) => s.add(new Prisma.Decimal(i.variant.price).mul(i.quantity)),
          new Prisma.Decimal(0)
        )
      ),
    new Prisma.Decimal(0)
  );

  const activityCounts: Record<CrmActivityAction, number> = {
    CART_REMINDER_SENT: 0,
    REVIEW_REQUEST_SENT: 0,
    QUOTATION_SENT: 0,
  };
  for (const row of activityThisWeek) {
    activityCounts[row.action] = row._count;
  }

  return {
    totalCustomers: customerRows.length,
    segmentCounts,
    abandonedCartCount: abandonedCarts.length,
    abandonedCartValue,
    pendingReviewRequestCount: pendingReviewCount,
    remindersSentThisWeek: activityCounts.CART_REMINDER_SENT,
    reviewRequestsSentThisWeek: activityCounts.REVIEW_REQUEST_SENT,
  };
};
