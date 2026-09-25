import { Prisma, QuotationStatus } from "@prisma/client";

import { prisma } from "../../database/prisma.js";
import { config } from "../../config/env.js";
import { AppError } from "../../shared/errors/AppError.js";
import { sendEmail } from "../../shared/email/resend.client.js";
import { quotationEmail } from "../../shared/email/templates.js";
import { recordCrmActivity } from "../../shared/crm/crmActivity.js";
import { buildQuotationPdf } from "../../shared/pdf/quotation.js";

import {
  CreateQuotationInput,
  ListQuotationsQuery,
  QuotationItemInput,
  RespondToQuotationInput,
  SetQuotationStatusInput,
  UpdateQuotationInput,
} from "./quotations.validation.js";

interface Actor {
  id: string;
  name: string;
}

// Matches the storefront's own convention (see products.service.ts /
// shared/pdf/invoice.ts): every rate entered anywhere in this app is
// GST-inclusive, so a quotation's total is exactly what the customer sees
// and — on conversion — exactly what they're invoiced. GST shown on the
// quotation PDF is extracted out of that total, not added on top.
const GST_RATE = 0.18;

const round2 = (n: number) => Math.round(n * 100) / 100;

const QUOTATION_INCLUDE = {
  items: { orderBy: { position: "asc" as const } },
  createdBy: { select: { id: true, firstName: true, lastName: true } },
  customer: { select: { id: true, firstName: true, lastName: true, email: true } },
  lead: { select: { id: true, name: true } },
  convertedOrder: { select: { id: true, orderNumber: true } },
} satisfies Prisma.QuotationInclude;

type QuotationWithRelations = Prisma.QuotationGetPayload<{ include: typeof QUOTATION_INCLUDE }>;

const generateQuotationNumber = async (): Promise<string> => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");

  let quotationNumber = "";
  let unique = false;

  while (!unique) {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    quotationNumber = `JBM-Q-${datePart}-${suffix}`;
    const existing = await prisma.quotation.findUnique({ where: { quotationNumber } });
    unique = !existing;
  }

  return quotationNumber;
};

const lineTotalFor = (item: QuotationItemInput): number =>
  round2(item.quantity * item.rate * (1 - (item.discountPercent ?? 0) / 100));

const computeTotals = (items: QuotationItemInput[], transportCharge: number) => {
  const subtotal = round2(items.reduce((sum, item) => sum + lineTotalFor(item), 0));
  const total = round2(subtotal + transportCharge);
  return { subtotal, total };
};

/** The taxable value and GST amount implied by a GST-inclusive total, for display only. */
export const extractGst = (inclusiveTotal: number) => {
  const taxable = round2(inclusiveTotal / (1 + GST_RATE));
  const gstAmount = round2(inclusiveTotal - taxable);
  return { taxable, gstAmount, gstRate: GST_RATE };
};

const viewUrlFor = (viewToken: string) => `${config.frontend.url}/quote/${viewToken}`;

/**
 * A quotation left SENT or VIEWED past its own validity date is stale —
 * checked lazily on every read rather than by a background job, since
 * nothing in this backend runs on a schedule. Cheap: one indexed UPDATE.
 */
const sweepExpired = () =>
  prisma.quotation.updateMany({
    where: {
      status: { in: [QuotationStatus.SENT, QuotationStatus.VIEWED] },
      validUntil: { lt: new Date() },
    },
    data: { status: QuotationStatus.EXPIRED },
  });

/* ===========================================================
   CREATE / UPDATE
=========================================================== */

const buildItemsCreate = (
  items: QuotationItemInput[]
): Prisma.QuotationItemCreateManyQuotationInput[] =>
  items.map((item, position) => ({
    productName: item.productName,
    variantLabel: item.variantLabel || undefined,
    sku: item.sku || undefined,
    quantity: item.quantity,
    rate: item.rate,
    discountPercent: item.discountPercent ?? 0,
    lineTotal: lineTotalFor(item),
    position,
  }));

export const createQuotation = async (data: CreateQuotationInput, actor: Actor) => {
  const { subtotal, total } = computeTotals(data.items, data.transportCharge ?? 0);
  const quotationNumber = await generateQuotationNumber();

  const quotation = await prisma.quotation.create({
    data: {
      quotationNumber,
      customerId: data.customerId,
      leadId: data.leadId,
      customerName: data.customerName,
      companyName: data.companyName,
      contactPhone: data.contactPhone,
      contactEmail: data.contactEmail || undefined,
      gstin: data.gstin,
      shippingLine1: data.shippingLine1,
      shippingLine2: data.shippingLine2,
      shippingCity: data.shippingCity,
      shippingState: data.shippingState,
      shippingPostalCode: data.shippingPostalCode,
      shippingCountry: data.shippingCountry,
      validUntil: data.validUntil,
      creditPeriod: data.creditPeriod,
      notes: data.notes,
      transportCharge: data.transportCharge ?? 0,
      subtotal,
      total,
      createdById: actor.id,
      items: { createMany: { data: buildItemsCreate(data.items) } },
    },
    include: QUOTATION_INCLUDE,
  });

  return quotation;
};

const getQuotationOr404 = async (id: string): Promise<QuotationWithRelations> => {
  const quotation = await prisma.quotation.findUnique({
    where: { id },
    include: QUOTATION_INCLUDE,
  });
  if (!quotation) throw new AppError("Quotation not found", 404, "QUOTATION_NOT_FOUND");
  return quotation;
};

/**
 * Editing is DRAFT-only, on purpose — once a quotation has been sent it's a
 * document the customer may already have in hand, so changing its contents
 * later out from under them would be misleading. Anything wrong with a sent
 * quotation gets a fresh one instead.
 */
export const updateQuotation = async (id: string, data: UpdateQuotationInput) => {
  const existing = await getQuotationOr404(id);
  if (existing.status !== QuotationStatus.DRAFT) {
    throw new AppError(
      "Only a draft quotation can be edited — send a new one instead",
      400,
      "QUOTATION_NOT_DRAFT"
    );
  }

  const { subtotal, total } = computeTotals(data.items, data.transportCharge ?? 0);

  await prisma.$transaction([
    prisma.quotationItem.deleteMany({ where: { quotationId: id } }),
    prisma.quotation.update({
      where: { id },
      data: {
        customerId: data.customerId,
        leadId: data.leadId,
        customerName: data.customerName,
        companyName: data.companyName,
        contactPhone: data.contactPhone,
        contactEmail: data.contactEmail || undefined,
        gstin: data.gstin,
        shippingLine1: data.shippingLine1,
        shippingLine2: data.shippingLine2,
        shippingCity: data.shippingCity,
        shippingState: data.shippingState,
        shippingPostalCode: data.shippingPostalCode,
        shippingCountry: data.shippingCountry,
        validUntil: data.validUntil,
        creditPeriod: data.creditPeriod,
        notes: data.notes,
        transportCharge: data.transportCharge ?? 0,
        subtotal,
        total,
        items: { createMany: { data: buildItemsCreate(data.items) } },
      },
    }),
  ]);

  return getQuotationOr404(id);
};

export const deleteQuotation = async (id: string) => {
  const existing = await getQuotationOr404(id);
  if (existing.status !== QuotationStatus.DRAFT) {
    throw new AppError(
      "Only a draft quotation can be deleted",
      400,
      "QUOTATION_NOT_DRAFT"
    );
  }
  await prisma.quotation.delete({ where: { id } });
  return { success: true, message: "Quotation deleted" };
};

/* ===========================================================
   READ
=========================================================== */

export const listQuotations = async (query: ListQuotationsQuery) => {
  await sweepExpired();

  const where: Prisma.QuotationWhereInput = {
    ...(query.status ? { status: query.status } : {}),
    ...(query.customerId ? { customerId: query.customerId } : {}),
    ...(query.leadId ? { leadId: query.leadId } : {}),
    ...(query.search
      ? {
          OR: [
            { customerName: { contains: query.search, mode: "insensitive" } },
            { companyName: { contains: query.search, mode: "insensitive" } },
            { quotationNumber: { contains: query.search, mode: "insensitive" } },
            { contactEmail: { contains: query.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.quotation.findMany({
      where,
      include: QUOTATION_INCLUDE,
      orderBy: { createdAt: "desc" },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
    prisma.quotation.count({ where }),
  ]);

  return { items, total, page: query.page, limit: query.limit };
};

export const getQuotationById = async (id: string) => {
  await sweepExpired();
  return getQuotationOr404(id);
};

/** Public, token-gated read — used by the link staff share with the customer. */
export const getQuotationByToken = async (token: string) => {
  await sweepExpired();

  const quotation = await prisma.quotation.findUnique({
    where: { viewToken: token },
    include: QUOTATION_INCLUDE,
  });

  // A DRAFT is never shown publicly — the link exists from the moment the
  // quotation is created, before staff have necessarily finished it or
  // chosen to send it.
  if (!quotation || quotation.status === QuotationStatus.DRAFT) {
    throw new AppError("Quotation not found", 404, "QUOTATION_NOT_FOUND");
  }

  if (quotation.status === QuotationStatus.SENT) {
    await prisma.quotation.update({
      where: { id: quotation.id },
      data: { status: QuotationStatus.VIEWED, viewedAt: new Date() },
    });
    quotation.status = QuotationStatus.VIEWED;
    quotation.viewedAt = new Date();
  }

  return quotation;
};

/* ===========================================================
   PDF
=========================================================== */

/** Only needed to email the PDF as an attachment; a direct download streams the doc instead. */
const renderQuotationPdfBuffer = (quotation: QuotationWithRelations): Promise<Buffer> => {
  const doc = buildQuotationPdf(quotation);
  const chunks: Buffer[] = [];

  return new Promise((resolve, reject) => {
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    doc.end();
  });
};

/* ===========================================================
   SEND
=========================================================== */

export const sendQuotation = async (id: string, actor: Actor) => {
  const quotation = await getQuotationOr404(id);
  if (quotation.status !== QuotationStatus.DRAFT) {
    throw new AppError(
      "This quotation has already been sent",
      400,
      "QUOTATION_ALREADY_SENT"
    );
  }

  const updated = await prisma.quotation.update({
    where: { id },
    data: { status: QuotationStatus.SENT, sentAt: new Date() },
    include: QUOTATION_INCLUDE,
  });

  let emailed = false;
  if (updated.contactEmail) {
    const pdfBuffer = await renderQuotationPdfBuffer(updated);

    await sendEmail({
      to: updated.contactEmail,
      subject: `Quotation ${updated.quotationNumber} from JBM Buildcare Products`,
      html: quotationEmail({
        customerName: updated.customerName,
        quotationNumber: updated.quotationNumber,
        total: Number(updated.total.toString()).toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
        validUntil: updated.validUntil,
        viewUrl: viewUrlFor(updated.viewToken),
      }),
      attachments: [
        { filename: `${updated.quotationNumber}.pdf`, content: pdfBuffer },
      ],
    });
    emailed = true;
  }

  if (updated.customerId) {
    try {
      await recordCrmActivity({
        action: "QUOTATION_SENT",
        actor,
        customer: {
          id: updated.customerId,
          name: updated.customerName,
          email: updated.contactEmail ?? "",
        },
        targetId: updated.id,
        note: updated.quotationNumber,
      });
    } catch (err) {
      console.error("Failed to record quotation-sent activity:", err);
    }
  }

  return { quotation: updated, emailed, viewUrl: viewUrlFor(updated.viewToken) };
};

/* ===========================================================
   STATUS (staff) / RESPOND (public)
=========================================================== */

const RESPONSE_ALLOWED_FROM: QuotationStatus[] = [
  QuotationStatus.SENT,
  QuotationStatus.VIEWED,
];

export const setQuotationStatus = async (id: string, data: SetQuotationStatusInput) => {
  const existing = await getQuotationOr404(id);

  if (existing.status === QuotationStatus.DRAFT && data.status !== QuotationStatus.DRAFT) {
    throw new AppError(
      "Send the quotation before changing its status",
      400,
      "QUOTATION_NOT_SENT"
    );
  }

  const respondedNow =
    data.status === QuotationStatus.ACCEPTED || data.status === QuotationStatus.REJECTED;

  return prisma.quotation.update({
    where: { id },
    data: {
      status: data.status,
      rejectionReason:
        data.status === QuotationStatus.REJECTED ? data.rejectionReason ?? null : null,
      ...(respondedNow ? { respondedAt: new Date() } : {}),
    },
    include: QUOTATION_INCLUDE,
  });
};

/** Public — the customer accepting or rejecting from their own view link. */
export const respondToQuotation = async (token: string, data: RespondToQuotationInput) => {
  const quotation = await prisma.quotation.findUnique({ where: { viewToken: token } });
  if (!quotation) throw new AppError("Quotation not found", 404, "QUOTATION_NOT_FOUND");

  if (!RESPONSE_ALLOWED_FROM.includes(quotation.status)) {
    throw new AppError(
      "This quotation can no longer be responded to",
      400,
      "QUOTATION_NOT_RESPONDABLE"
    );
  }

  const status = data.action === "accept" ? QuotationStatus.ACCEPTED : QuotationStatus.REJECTED;

  await prisma.quotation.update({
    where: { id: quotation.id },
    data: {
      status,
      respondedAt: new Date(),
      rejectionReason: status === QuotationStatus.REJECTED ? data.rejectionReason ?? null : null,
    },
  });

  return getQuotationByTokenRaw(token);
};

// getQuotationByToken (above) has view/expiry side effects meant for an
// actual "open the link" visit; after responding we just want the fresh row.
const getQuotationByTokenRaw = (token: string) =>
  prisma.quotation.findUniqueOrThrow({ where: { viewToken: token }, include: QUOTATION_INCLUDE });

/* ===========================================================
   CONVERT TO ORDER
=========================================================== */

const generateOrderNumberForConversion = async (): Promise<string> => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  let orderNumber = "";
  let unique = false;
  while (!unique) {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    orderNumber = `JBM-${datePart}-${suffix}`;
    unique = !(await prisma.order.findUnique({ where: { orderNumber } }));
  }
  return orderNumber;
};

/**
 * Builds a real Order directly from the quotation's own line items — this is
 * an offline, already-negotiated sale, so it deliberately skips the
 * cart/stock/catalog checks a normal checkout goes through (an item may not
 * even correspond to a current catalog listing, e.g. a one-off custom rate).
 * Staff reconcile stock separately, the same way any other offline order is
 * handled.
 */
export const convertQuotationToOrder = async (id: string) => {
  const quotation = await getQuotationOr404(id);

  if (quotation.status !== QuotationStatus.ACCEPTED) {
    throw new AppError(
      "Only an accepted quotation can be converted into an order",
      400,
      "QUOTATION_NOT_ACCEPTED"
    );
  }
  if (quotation.convertedOrderId) {
    throw new AppError(
      "This quotation has already been converted into an order",
      400,
      "ALREADY_CONVERTED"
    );
  }
  if (!quotation.customerId) {
    throw new AppError(
      "Link this quotation to a real customer account before converting it — a quotation made for a lead needs that lead converted to a customer first",
      400,
      "NO_LINKED_CUSTOMER"
    );
  }
  if (
    !quotation.shippingLine1 ||
    !quotation.shippingCity ||
    !quotation.shippingState ||
    !quotation.shippingPostalCode
  ) {
    throw new AppError(
      "Add the delivery address to this quotation before converting it",
      400,
      "MISSING_SHIPPING_ADDRESS"
    );
  }
  if (!quotation.contactPhone) {
    throw new AppError(
      "Add a contact phone number to this quotation before converting it",
      400,
      "MISSING_PHONE"
    );
  }

  const orderNumber = await generateOrderNumberForConversion();

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        orderNumber,
        userId: quotation.customerId!,
        status: "CONFIRMED",
        paymentMethod: "OFFLINE",
        total: quotation.total,
        notes: `Converted from quotation ${quotation.quotationNumber}.`,
        shippingName: quotation.customerName,
        shippingPhone: quotation.contactPhone!,
        shippingLine1: quotation.shippingLine1!,
        shippingLine2: quotation.shippingLine2,
        shippingCity: quotation.shippingCity!,
        shippingState: quotation.shippingState!,
        shippingPostalCode: quotation.shippingPostalCode!,
        shippingCountry: quotation.shippingCountry || "India",
        items: {
          createMany: {
            data: quotation.items.map((item) => ({
              productName: item.productName,
              variantLabel: item.variantLabel ?? "-",
              sku: item.sku ?? "-",
              unitPrice: item.rate,
              quantity: item.quantity,
              lineTotal: item.lineTotal,
            })),
          },
        },
      },
    });

    await tx.quotation.update({
      where: { id: quotation.id },
      data: { convertedOrderId: created.id },
    });

    return created;
  });

  return { order, quotationId: quotation.id };
};
