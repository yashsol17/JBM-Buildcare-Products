import { OrderStatus, Prisma } from "@prisma/client";

import { prisma } from "../../database/prisma.js";
import { DEFAULT_LOW_STOCK_THRESHOLD } from "../../constants/inventory.constants.js";

import { FrequentBuyersQuery, TopProductsQuery } from "./reports.validation.js";

// Orders in these statuses represent an actual completed/in-flight sale —
// PENDING_PAYMENT hasn't been paid yet and CANCELLED never went through.
const COUNTED_STATUSES: OrderStatus[] = [
  OrderStatus.CONFIRMED,
  OrderStatus.PROCESSING,
  OrderStatus.SHIPPED,
  OrderStatus.DELIVERED,
];

/**
 * Counts variants below their own low-stock threshold, falling back to the
 * global default where an Admin hasn't set one. Raw SQL because this compares
 * two columns via COALESCE, which Prisma's typed `where` can't express.
 */
const countLowStockVariants = async (): Promise<number> => {
  const rows = await prisma.$queryRaw<{ count: bigint }[]>`
    SELECT COUNT(*)::bigint AS count
    FROM "product_variants" pv
    JOIN "products" p ON p."id" = pv."productId"
    WHERE p."deletedAt" IS NULL
      AND pv."stock" < COALESCE(pv."lowStockThreshold", ${DEFAULT_LOW_STOCK_THRESHOLD})
  `;
  return Number(rows[0]?.count ?? 0);
};

const getPeriodRange = (
  period: "month" | "year",
  year?: number,
  month?: number
) => {
  const now = new Date();
  const y = year ?? now.getFullYear();

  if (period === "year") {
    return {
      from: new Date(Date.UTC(y, 0, 1)),
      to: new Date(Date.UTC(y + 1, 0, 1)),
    };
  }

  const m = (month ?? now.getMonth() + 1) - 1;
  return {
    from: new Date(Date.UTC(y, m, 1)),
    to: new Date(Date.UTC(y, m + 1, 1)),
  };
};

export const getSummary = async () => {
  const [revenueAgg, totalOrders, pendingPaymentCount, lowStockCount] =
    await Promise.all([
      prisma.order.aggregate({
        where: { status: { in: COUNTED_STATUSES } },
        _sum: { total: true },
      }),
      prisma.order.count(),
      prisma.order.count({ where: { status: OrderStatus.PENDING_PAYMENT } }),
      countLowStockVariants(),
    ]);

  return {
    totalRevenue: revenueAgg._sum.total ?? new Prisma.Decimal(0),
    totalOrders,
    pendingPaymentCount,
    lowStockCount,
  };
};

export const getTopProducts = async (query: TopProductsQuery) => {
  const { from, to } = getPeriodRange(query.period, query.year, query.month);

  const grouped = await prisma.orderItem.groupBy({
    by: ["productName"],
    where: {
      order: {
        status: { in: COUNTED_STATUSES },
        createdAt: { gte: from, lt: to },
      },
    },
    _sum: { quantity: true, lineTotal: true },
    orderBy: { _sum: { quantity: "desc" } },
    take: query.limit,
  });

  return {
    period: query.period,
    from,
    to,
    products: grouped.map((g) => ({
      productName: g.productName,
      totalQuantity: g._sum.quantity ?? 0,
      totalRevenue: g._sum.lineTotal ?? new Prisma.Decimal(0),
    })),
  };
};

export const getFrequentBuyers = async (query: FrequentBuyersQuery) => {
  const grouped = await prisma.order.groupBy({
    by: ["userId"],
    where: { status: { in: COUNTED_STATUSES } },
    _count: true,
    _sum: { total: true },
    orderBy: { _count: { userId: "desc" } },
    take: query.limit,
  });

  const users = await prisma.user.findMany({
    // Same rule as search: a closed account's name and email stop being
    // shown. Their past orders still count toward the totals — the revenue
    // was real — they just aren't identified by name any more.
    where: { id: { in: grouped.map((g) => g.userId) }, deletedAt: null },
    select: { id: true, firstName: true, lastName: true, email: true },
  });
  const userMap = new Map(users.map((u) => [u.id, u]));

  return grouped.map((g) => {
    const user = userMap.get(g.userId);
    return {
      userId: g.userId,
      firstName: user?.firstName ?? "Unknown",
      lastName: user?.lastName ?? "",
      email: user?.email ?? "",
      orderCount: g._count,
      totalSpent: g._sum?.total ?? new Prisma.Decimal(0),
    };
  });
};
