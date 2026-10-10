import { CrmActivityAction } from "@prisma/client";

import { prisma } from "../../database/prisma.js";

export interface CrmActor {
  /** Null for a system-automated action (see jobs/cartReminders.ts) — no
   *  staff member to attribute it to. userId is a nullable FK, so this
   *  passes straight through. */
  id: string | null;
  name: string;
}

/** Stand-in actor for CRM actions a background job takes on its own,
 *  rather than one a signed-in staff member triggered. */
export const AUTOMATED_ACTOR: CrmActor = { id: null, name: "Automated reminder" };

interface RecordCrmActivityInput {
  action: CrmActivityAction;
  actor: CrmActor;
  customer: { id: string; name: string; email: string };
  /** The cart or order id this action was taken on. */
  targetId: string;
  note?: string;
}

export const recordCrmActivity = async ({
  action,
  actor,
  customer,
  targetId,
  note,
}: RecordCrmActivityInput) => {
  await prisma.crmActivityLog.create({
    data: {
      action,
      userId: actor.id,
      userName: actor.name,
      customerId: customer.id,
      customerName: customer.name,
      customerEmail: customer.email,
      targetId,
      note,
    },
  });
};

export interface ListCrmActivityQuery {
  limit: number;
}

export const listCrmActivity = async (query: ListCrmActivityQuery) => {
  return prisma.crmActivityLog.findMany({
    orderBy: { createdAt: "desc" },
    take: query.limit,
  });
};
