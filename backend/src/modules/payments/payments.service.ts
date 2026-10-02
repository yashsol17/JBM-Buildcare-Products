import crypto from "crypto";
import Razorpay from "razorpay";
import { OrderStatus, PaymentStatus } from "@prisma/client";

import { prisma } from "../../database/prisma.js";
import { config } from "../../config/env.js";
import { AppError } from "../../shared/errors/AppError.js";
import { secureCompareHex } from "../../utils/crypto.js";
import { sendEmail } from "../../shared/email/resend.client.js";
import { newOrderEmail, refundConfirmedEmail } from "../../shared/email/templates.js";
import { sendPushToUsers } from "../../shared/push/expo.js";
import { listOrderStaff } from "../../shared/staff/orderStaff.js";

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

/**
 * Tells the people who fulfil orders that one has just been paid — admins, and
 * managers who've been granted MANAGE_ORDERS. Fired on payment (not when the
 * order is first created) so abandoned checkouts don't ping anyone.
 *
 * Best-effort like every other notification: it swallows its own errors, since
 * a payment that has already succeeded must never be reported as failed just
 * because the notice couldn't be written.
 */
export const notifyStaffOfPaidOrder = async (orderId: string) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { user: { select: { firstName: true, lastName: true } } },
    });

    if (!order) return;

    const staff = await listOrderStaff();

    if (staff.length === 0) return;

    const customer = `${order.user.firstName} ${order.user.lastName}`.trim();
    const amount = Number(order.total).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    await prisma.notification.createMany({
      data: staff.map((member) => ({
        userId: member.id,
        type: "ORDER_STATUS" as const,
        title: "New order received",
        message: `${customer} paid for order ${order.orderNumber} (₹${amount}).`,
        link: `${member.role === "ADMIN" ? "/admin" : "/manager"}/orders`,
      })),
    });

    // Email alongside the in-app notification — the in-app one only surfaces
    // while someone has the dashboard open, and a paid order needs attention
    // even if no one is looking at it right now.
    await Promise.all(
      staff.map((member) =>
        sendEmail({
          to: member.email,
          subject: `New order ${order.orderNumber} — ₹${amount}`,
          html: newOrderEmail({
            customerName: customer || "a customer",
            orderNumber: order.orderNumber,
            amount,
            ordersUrl: `${config.frontend.url}/${member.role === "ADMIN" ? "admin" : "manager"}/orders?status=CONFIRMED`,
          }),
        }).catch((err) => console.error(`Failed to email ${member.email} about new order:`, err))
      )
    );

    await sendPushToUsers(
      staff.map((m) => m.id),
      {
        title: "New order received",
        body: `${customer || "A customer"} paid for order ${order.orderNumber} (₹${amount}).`,
        link: "/orders",
      }
    );
  } catch (err) {
    console.error("Failed to notify staff of new order:", err);
  }
};

const markPaymentSuccessAndConfirmOrder = async (
  paymentId: string,
  orderId: string,
  providerPaymentId: string
) => {
  const newlyPaid = await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({ where: { id: paymentId } });

    if (!payment || payment.status === PaymentStatus.SUCCESS) {
      return false; // already processed — idempotent no-op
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

    return true;
  });

  // Only the call that actually flipped the payment to SUCCESS notifies. The
  // browser callback and Razorpay's webhook both land here for the same
  // payment, and the loser of that race must not send a second notice.
  if (newlyPaid) await notifyStaffOfPaidOrder(orderId);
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
