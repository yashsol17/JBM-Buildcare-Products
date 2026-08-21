import { LeadStatus, Prisma, Role } from "@prisma/client";

import { prisma } from "../../database/prisma.js";
import { AppError } from "../../shared/errors/AppError.js";
import { parseCsv } from "../../utils/csv.js";
import {
  createNotification,
  getStaffBasePath,
} from "../notifications/notifications.service.js";

import {
  CreateLeadInput,
  ListLeadsQuery,
  UpdateLeadInput,
} from "./leads.validation.js";

interface Actor {
  id: string;
  name: string;
}

const OPEN_STATUSES: LeadStatus[] = ["NEW", "CONTACTED", "QUALIFIED"];

/**
 * Least-loaded round robin: assigns to whichever active Sales Manager
 * currently has the fewest open leads, rather than a strict alternating
 * order. Simpler to reason about (no "whose turn is it" state to persist)
 * and self-corrects if one manager is away for a few days.
 */
const pickRoundRobinAssignee = async (): Promise<string | null> => {
  const managers = await prisma.user.findMany({
    where: { role: Role.MANAGER, isActive: true, permissions: { has: "MANAGE_CRM" } },
    select: { id: true },
  });

  if (managers.length === 0) return null;
  if (managers.length === 1) return managers[0].id;

  const counts = await prisma.lead.groupBy({
    by: ["assignedToId"],
    where: { assignedToId: { in: managers.map((m) => m.id) }, status: { in: OPEN_STATUSES } },
    _count: true,
  });
  const countMap = new Map(counts.map((c) => [c.assignedToId, c._count]));

  let best = managers[0].id;
  let bestCount = countMap.get(best) ?? 0;
  for (const m of managers.slice(1)) {
    const c = countMap.get(m.id) ?? 0;
    if (c < bestCount) {
      best = m.id;
      bestCount = c;
    }
  }
  return best;
};

/** Checks both open Leads and existing customer accounts for a phone/email match. */
export const findPossibleDuplicates = async (phone?: string, email?: string) => {
  if (!phone && !email) return { duplicateLead: null, existingCustomer: null };

  const phoneOrEmail = [
    ...(phone ? [{ phone }] : []),
    ...(email ? [{ email }] : []),
  ];

  const [duplicateLead, existingCustomer] = await Promise.all([
    prisma.lead.findFirst({
      where: {
        status: { in: OPEN_STATUSES },
        OR: phoneOrEmail,
      },
      select: { id: true, name: true, status: true },
    }),
    prisma.user.findFirst({
      where: {
        role: Role.USER,
        OR: phoneOrEmail,
      },
      select: { id: true, firstName: true, lastName: true, email: true },
    }),
  ]);

  return { duplicateLead, existingCustomer };
};

export const createLead = async (data: CreateLeadInput, actor: Actor | null) => {
  const assignedToId =
    data.assignedToId ?? (await pickRoundRobinAssignee()) ?? undefined;

  const { duplicateLead, existingCustomer } = await findPossibleDuplicates(
    data.phone,
    data.email || undefined
  );

  const lead = await prisma.lead.create({
    data: {
      name: data.name,
      phone: data.phone,
      email: data.email || undefined,
      companyName: data.companyName,
      source: data.source,
      notes: data.notes,
      assignedToId,
      createdById: actor?.id,
    },
    include: { assignedTo: { select: { id: true, firstName: true, lastName: true } } },
  });

  if (lead.assignedToId) {
    try {
      const base = await getStaffBasePath(lead.assignedToId);
      await createNotification({
        userId: lead.assignedToId,
        type: "LEAD_ASSIGNED",
        title: "New lead assigned to you",
        message: `${lead.name} was just assigned to you (source: ${lead.source}).`,
        link: `${base}/crm/leads`,
      });
    } catch (err) {
      console.error("Failed to create lead-assigned notification:", err);
    }
  }

  return {
    lead,
    possibleDuplicate: duplicateLead
      ? { type: "lead" as const, id: duplicateLead.id, label: duplicateLead.name }
      : existingCustomer
        ? {
            type: "customer" as const,
            id: existingCustomer.id,
            label: `${existingCustomer.firstName} ${existingCustomer.lastName} (${existingCustomer.email})`,
          }
        : null,
  };
};

export const listLeads = async (query: ListLeadsQuery, requesterId: string) => {
  const where: Prisma.LeadWhereInput = {
    ...(query.status ? { status: query.status } : {}),
    ...(query.assignedToId ? { assignedToId: query.assignedToId } : {}),
    ...(query.mine ? { assignedToId: requesterId } : {}),
    ...(query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: "insensitive" } },
            { phone: { contains: query.search, mode: "insensitive" } },
            { email: { contains: query.search, mode: "insensitive" } },
            { companyName: { contains: query.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.lead.findMany({
      where,
      include: {
        assignedTo: { select: { id: true, firstName: true, lastName: true } },
        _count: { select: { tasks: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
    prisma.lead.count({ where }),
  ]);

  return { items, total, page: query.page, limit: query.limit };
};

export const getLead = async (id: string) => {
  const lead = await prisma.lead.findUnique({
    where: { id },
    include: {
      assignedTo: { select: { id: true, firstName: true, lastName: true } },
      createdBy: { select: { id: true, firstName: true, lastName: true } },
      convertedUser: { select: { id: true, firstName: true, lastName: true, email: true } },
      tasks: { orderBy: { dueDate: "asc" } },
    },
  });

  if (!lead) throw new AppError("Lead not found", 404, "LEAD_NOT_FOUND");
  return lead;
};

export const updateLead = async (id: string, data: UpdateLeadInput) => {
  const existing = await prisma.lead.findUnique({ where: { id } });
  if (!existing) throw new AppError("Lead not found", 404, "LEAD_NOT_FOUND");

  const updated = await prisma.lead.update({
    where: { id },
    data: {
      ...data,
      email: data.email === "" ? null : data.email,
    },
    include: { assignedTo: { select: { id: true, firstName: true, lastName: true } } },
  });

  if (data.assignedToId && data.assignedToId !== existing.assignedToId) {
    try {
      const base = await getStaffBasePath(data.assignedToId);
      await createNotification({
        userId: data.assignedToId,
        type: "LEAD_ASSIGNED",
        title: "Lead reassigned to you",
        message: `${updated.name} was just reassigned to you.`,
        link: `${base}/crm/leads`,
      });
    } catch (err) {
      console.error("Failed to create lead-assigned notification:", err);
    }
  }

  return updated;
};

export const convertLead = async (id: string, userId: string) => {
  const [lead, user] = await Promise.all([
    prisma.lead.findUnique({ where: { id } }),
    prisma.user.findUnique({ where: { id: userId } }),
  ]);

  if (!lead) throw new AppError("Lead not found", 404, "LEAD_NOT_FOUND");
  if (!user || user.role !== Role.USER) {
    throw new AppError("That account isn't a customer", 400, "INVALID_CUSTOMER");
  }

  return prisma.lead.update({
    where: { id },
    data: {
      status: LeadStatus.CONVERTED,
      convertedUserId: userId,
      convertedAt: new Date(),
    },
    include: { convertedUser: { select: { id: true, firstName: true, lastName: true, email: true } } },
  });
};

export interface ImportLeadsResult {
  imported: number;
  skipped: { row: number; reason: string }[];
}

export const importLeadsCsv = async (
  buffer: Buffer,
  actor: Actor
): Promise<ImportLeadsResult> => {
  let rows: Record<string, string>[];

  try {
    rows = parseCsv(buffer);
  } catch {
    throw new AppError(
      "Could not parse the CSV file. Make sure it's a valid CSV with a header row.",
      400,
      "INVALID_CSV"
    );
  }

  const result: ImportLeadsResult = { imported: 0, skipped: [] };
  const assignedToId = await pickRoundRobinAssignee();
  const validRows: Record<string, string>[] = [];

  rows.forEach((row, index) => {
    const name = row.name?.trim();
    if (!name || name.length < 2) {
      result.skipped.push({ row: index + 2, reason: "Missing or invalid name" });
      return;
    }

    const phone = row.phone?.trim();
    if (phone && !/^[0-9]{10}$/.test(phone)) {
      result.skipped.push({ row: index + 2, reason: "Phone must be exactly 10 digits" });
      return;
    }

    validRows.push(row);
  });

  if (validRows.length > 0) {
    // createMany doesn't return the created rows or support relations, but
    // that's fine here — the import summary only needs counts, and the
    // frontend re-fetches the lead list separately to see them.
    await prisma.lead.createMany({
      data: validRows.map((row) => ({
        name: row.name.trim(),
        phone: row.phone?.trim() || undefined,
        email: row.email?.trim() || undefined,
        companyName: row.company?.trim() || row.companyname?.trim() || undefined,
        notes: row.notes?.trim() || undefined,
        source: "OTHER" as const,
        assignedToId: assignedToId ?? undefined,
        createdById: actor.id,
      })),
    });
    result.imported = validRows.length;
  }

  return result;
};
