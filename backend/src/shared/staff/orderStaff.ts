import { prisma } from "../../database/prisma.js";

/** Every active admin, plus every active manager who's been granted order
 *  access — the same audience that gets notified when an order is paid. */
export const listOrderStaff = () =>
  prisma.user.findMany({
    where: {
      isActive: true,
      deletedAt: null,
      OR: [
        { role: "ADMIN" },
        { role: "MANAGER", permissions: { has: "MANAGE_ORDERS" } },
      ],
    },
    select: { id: true, role: true, email: true },
  });
