import { QuoteStatus } from "@prisma/client";

import { prisma } from "../../database/prisma.js";
import { config } from "../../config/env.js";
import { AppError } from "../../shared/errors/AppError.js";
import { sendEmail } from "../../shared/email/resend.client.js";
import { quoteRequestEmail } from "../../shared/email/templates.js";

import {
  CreateQuoteRequestInput,
  UpdateQuoteStatusInput,
} from "./quotes.validation.js";

const QUOTE_INCLUDE = {
  items: true,
  user: {
    select: { id: true, firstName: true, lastName: true, email: true },
  },
} as const;

export const createQuoteRequest = async (
  userId: string,
  data: CreateQuoteRequestInput
) => {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: { items: { include: { variant: { include: { product: true } } } } },
  });

  if (!cart || cart.items.length === 0) {
    throw new AppError(
      "Add items to your cart before requesting a quote",
      400,
      "CART_EMPTY"
    );
  }

  const quote = await prisma.quoteRequest.create({
    data: {
      userId,
      contactName: data.contactName,
      contactPhone: data.contactPhone,
      contactEmail: data.contactEmail,
      companyName: data.companyName,
      notes: data.notes,
      items: {
        createMany: {
          data: cart.items.map((item) => ({
            productName: item.variant.product.name,
            variantLabel: `${item.variant.value} ${item.variant.unit}`,
            sku: item.variant.sku,
            quantity: item.quantity,
          })),
        },
      },
    },
    include: QUOTE_INCLUDE,
  });

  await sendEmail({
    to: config.email.contact,
    subject: `New bulk quote request from ${data.contactName}`,
    html: quoteRequestEmail({ ...data, items: quote.items }),
    replyTo: data.contactEmail,
  });

  return quote;
};

export const listQuoteRequests = async (userId: string, isStaff: boolean) => {
  return prisma.quoteRequest.findMany({
    where: isStaff ? {} : { userId },
    include: QUOTE_INCLUDE,
    orderBy: { createdAt: "desc" },
  });
};

export const updateQuoteStatus = async (
  id: string,
  data: UpdateQuoteStatusInput
) => {
  const quote = await prisma.quoteRequest.findUnique({ where: { id } });

  if (!quote) {
    throw new AppError("Quote request not found", 404, "QUOTE_NOT_FOUND");
  }

  return prisma.quoteRequest.update({
    where: { id },
    data: { status: data.status as QuoteStatus },
    include: QUOTE_INCLUDE,
  });
};
