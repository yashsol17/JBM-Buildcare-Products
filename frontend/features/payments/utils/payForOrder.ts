import {
  createRazorpayOrder,
  verifyPayment,
} from "@/features/payments/api/payments.api";
import { openRazorpayCheckout, UPI_QR_FIRST_CONFIG } from "./loadRazorpay";

interface PayForOrderInput {
  orderId: string;
  user: { firstName: string; lastName: string; email: string } | null;
  onSettled: () => void;
}

export const payForOrder = async ({ orderId, user, onSettled }: PayForOrderInput) => {
  const { data } = await createRazorpayOrder(orderId);

  await openRazorpayCheckout({
    key: data.keyId,
    amount: data.amount,
    currency: data.currency,
    name: "JBM Buildcare Products",
    description: "Order payment",
    order_id: data.razorpayOrderId,
    prefill: {
      name: user ? `${user.firstName} ${user.lastName}` : undefined,
      email: user?.email,
    },
    theme: { color: "#214B8F" },
    config: UPI_QR_FIRST_CONFIG,
    handler: async (response) => {
      try {
        await verifyPayment(response);
      } catch {
        // Webhook is the authoritative path and will confirm independently.
      } finally {
        onSettled();
      }
    },
    modal: {
      ondismiss: onSettled,
    },
  });
};
