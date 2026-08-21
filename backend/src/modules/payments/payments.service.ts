import crypto from "crypto";
import Razorpay from "razorpay";
import { OrderStatus, PaymentStatus } from "@prisma/client";

import { prisma } from "../../database/prisma.js";
import { config } from "../../config/env.js";
import { AppError } from "../../shared/errors/AppError.js";
import { secureCompareHex } from "../../utils/crypto.js";
import { sendEmail } from "../../shared/email/resend.client.js";
import { refundConfirmedEmail } from "../../shared/email/templates.js";

import {
  CreateRazorpayOrderInput,
  VerifyPaymentInput,
} from "./payments.validation.js";

const razorpay = new Razorpay({
  key_id: config.razorpay.keyId,
  key_secret: config.razorpay.keySecret,
});

const hmacHex = (payload: string, secret: string): string =>
  crypto.createHmac("sha256", secret).update(payload).digest("hex");

/* ===========================================================
   CREATE RAZORPAY ORDER
=========================================================== */

export const createRazorpayOrder = async (
  userId: string,
  data: CreateRazorpayOrderInput
) => {
  const order = await prisma.order.findUnique({
    where: { id: data.orderId },
  });

  if (!order || order.userId !== userId) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  if (order.status !== OrderStatus.PENDING_PAYMENT) {
    throw new AppError(
      "This order is not awaiting payment",
      400,
      "ORDER_NOT_PAYABLE"
    );
  }

  const amountInPaise = Math.round(Number(order.total) * 100);

  const razorpayOrder = await razorpay.orders.create({
    amount: amountInPaise,
    currency: "INR",
    receipt: order.orderNumber,
  });

  await prisma.$transaction([
    prisma.payment.create({
      data: {
        orderId: order.id,
        providerOrderId: razorpayOrder.id,
        status: PaymentStatus.PENDING,
        amount: order.total,
      },
    }),
    prisma.order.update({
      where: { id: order.id },
      data: { paymentMethod: "ONLINE" },
    }),
  ]);

  return {
    razorpayOrderId: razorpayOrder.id,
    amount: amountInPaise,
    currency: "INR",
    keyId: config.razorpay.keyId,
  };
};

/* ===========================================================
   VERIFY (client-side callback path)
=========================================================== */

const markPaymentSuccessAndConfirmOrder = async (
  paymentId: string,
  orderId: string,
  providerPaymentId: string
) => {
  await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({ where: { id: paymentId } });

    if (!payment || payment.status === PaymentStatus.SUCCESS) {
      return; // already processed — idempotent no-op
    }

    await tx.payment.update({
      where: { id: paymentId },
      data: { status: PaymentStatus.SUCCESS, providerPaymentId },
    });

    const order = await tx.order.findUnique({ where: { id: orderId } });

    if (order && order.status === OrderStatus.PENDING_PAYMENT) {
      await tx.order.update({
        where: { id: orderId },
        data: { status: OrderStatus.CONFIRMED },
      });
    }
  });
};

export const verifyPayment = async (
  userId: string,
  data: VerifyPaymentInput
) => {
  const payment = await prisma.payment.findUnique({
    where: { providerOrderId: data.razorpay_order_id },
    include: { order: true },
  });

  if (!payment || payment.order.userId !== userId) {
    throw new AppError("Payment not found", 404, "PAYMENT_NOT_FOUND");
  }

  const expectedSignature = hmacHex(
    `${data.razorpay_order_id}|${data.razorpay_payment_id}`,
    config.razorpay.keySecret
  );

  if (!secureCompareHex(expectedSignature, data.razorpay_signature)) {
    throw new AppError(
      "Payment verification failed",
      400,
      "PAYMENT_VERIFICATION_FAILED"
    );
  }

  await markPaymentSuccessAndConfirmOrder(
    payment.id,
    payment.orderId,
    data.razorpay_payment_id
  );

  const order = await prisma.order.findUnique({ where: { id: payment.orderId } });

  return { success: true, data: { order } };
};

/* ===========================================================
   WEBHOOK (authoritative path)
=========================================================== */

interface RazorpayWebhookPayload {
  event: string;
  payload: {
    payment: {
      entity: {
        id: string;
        order_id: string;
        error_description?: string;
      };
    };
  };
}

export const handleWebhook = async (rawBody: Buffer, signature: string) => {
  const expectedSignature = hmacHex(
    rawBody.toString(),
    config.razorpay.webhookSecret
  );

  if (!secureCompareHex(expectedSignature, signature)) {
    throw new AppError("Invalid webhook signature", 400, "INVALID_SIGNATURE");
  }

  const event = JSON.parse(rawBody.toString()) as RazorpayWebhookPayload;
  const paymentEntity = event.payload?.payment?.entity;

  if (!paymentEntity) {
    return; // not a payment event we care about
  }

  const payment = await prisma.payment.findUnique({
    where: { providerOrderId: paymentEntity.order_id },
  });

  if (!payment) {
    // No matching Payment row (shouldn't normally happen — we create it
    // before opening the checkout widget). Ack anyway so Razorpay stops retrying.
    return;
  }

  if (event.event === "payment.captured") {
    await markPaymentSuccessAndConfirmOrder(
      payment.id,
      payment.orderId,
      paymentEntity.id
    );
  } else if (event.event === "payment.failed") {
    if (payment.status === PaymentStatus.PENDING) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.FAILED,
          failureReason: paymentEntity.error_description ?? "Payment failed",
        },
      });
    }
  }
};

/* ===========================================================
   MANUAL REFUND (staff-marked, actual refund processed in Razorpay dashboard)
=========================================================== */

export const markRefunded = async (paymentId: string) => {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { order: { include: { user: true } } },
  });

  if (!payment) {
    throw new AppError("Payment not found", 404, "PAYMENT_NOT_FOUND");
  }

  if (payment.status !== PaymentStatus.SUCCESS) {
    throw new AppError(
      "Only successful payments can be marked refunded",
      400,
      "PAYMENT_NOT_REFUNDABLE"
    );
  }

  if (payment.refundedAt) {
    throw new AppError(
      "This payment is already marked refunded",
      400,
      "ALREADY_REFUNDED"
    );
  }

  const updated = await prisma.payment.update({
    where: { id: paymentId },
    data: { refundedAt: new Date() },
  });

  await sendEmail({
    to: payment.order.user.email,
    subject: `Refund processed for order ${payment.order.orderNumber}`,
    html: refundConfirmedEmail(
      payment.order.orderNumber,
      Number(payment.amount).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    ),
  });

  return updated;
};
