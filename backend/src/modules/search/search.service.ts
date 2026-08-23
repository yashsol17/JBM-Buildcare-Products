import { prisma } from "../../database/prisma.js";
import { can, PermissionSubject } from "../../shared/permissions.js";

const RESULTS_PER_CATEGORY = 5;

export const globalSearch = async (query: string, requester: PermissionSubject) => {
  // Results are gated per category, so a manager only ever sees the kinds of
  // record they're allowed to work with. Products carry their draft/archived
  // status, which isn't public — hence a permission check here too, matching
  // the one the products module itself applies.
  const canProducts =
    can(requester, "MANAGE_PRODUCTS") || can(requester, "MANAGE_INVENTORY");
  const canOrders = can(requester, "MANAGE_ORDERS");
  const canCrm = can(requester, "MANAGE_CRM");

  const [products, orders, customers, leads] = await Promise.all([
    canProducts
      ? prisma.product.findMany({
          where: {
            deletedAt: null,
            name: { contains: query, mode: "insensitive" },
          },
          select: { id: true, name: true, slug: true, status: true },
          take: RESULTS_PER_CATEGORY,
        })
      : Promise.resolve([]),
    canOrders
      ? prisma.order.findMany({
          where: { orderNumber: { contains: query, mode: "insensitive" } },
          select: { id: true, orderNumber: true, status: true, total: true },
          orderBy: { createdAt: "desc" },
          take: RESULTS_PER_CATEGORY,
        })
      : Promise.resolve([]),
    canCrm
      ? prisma.user.findMany({
          where: {
            role: "USER",
            // A closed account must stop surfacing its name and email. The
            // row is kept for order history, but a soft-deleted customer is
            // not a person staff should be able to look up any more.
            deletedAt: null,
            OR: [
              { firstName: { contains: query, mode: "insensitive" } },
              { lastName: { contains: query, mode: "insensitive" } },
              { email: { contains: query, mode: "insensitive" } },
              { phone: { contains: query, mode: "insensitive" } },
            ],
          },
          select: { id: true, firstName: true, lastName: true, email: true },
          take: RESULTS_PER_CATEGORY,
        })
      : Promise.resolve([]),
    canCrm
      ? prisma.lead.findMany({
          where: {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { phone: { contains: query, mode: "insensitive" } },
              { email: { contains: query, mode: "insensitive" } },
              { companyName: { contains: query, mode: "insensitive" } },
            ],
          },
          select: { id: true, name: true, status: true, companyName: true },
          take: RESULTS_PER_CATEGORY,
        })
      : Promise.resolve([]),
  ]);

  return { products, orders, customers, leads };
};
