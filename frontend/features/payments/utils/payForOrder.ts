import {
  createRazorpayOrder,
  verifyPayment,
} from "@/features/payments/api/payments.api";
import { openRazorpayCheckout, UPI_QR_FIRST_CONFIG } from "./loadRazorpay";

/**
 * How the payment window ended:
 * - success:   Razorpay reported a payment and our server verified it.
 * - verifying: Razorpay reported a payment but our own verification call
 *              didn't come back (e.g. a network blip). The payment probably
 *              went through and the webhook will confirm the order — so this
 *              must not be shown as a failure.
 * - failed:    a payment attempt was made and it failed (card declined, UPI
 *              timed out, bank error, ...) and the customer then closed the
 *              window without a successful retry.
 * - cancelled: the window was closed without any payment attempt.
 */
export type PaymentOutcome = "success" | "verifying" | "failed" | "cancelled";

interface PayForOrderInput {
  orderId: string;
  user: { firstName: string; lastName: string; email: string } | null;
  onSettled: (outcome: PaymentOutcome, failureReason?: string) => void;
}

export const payForOrder = async ({ orderId, user, onSettled }: PayForOrderInput) => {
  const { data } = await createRazorpayOrder(orderId);

  let failureReason: string | undefined;
  let attemptFailed = false;
  let settled = false;

  // Razorpay can call both the handler and ondismiss for the same session;
  // only the first outcome counts.
  const settle = (outcome: PaymentOutcome, reason?: string) => {
    if (settled) return;
    settled = true;
    onSettled(outcome, reason);
  };

  await openRazorpayCheckout(
    {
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
          settle("success");
        } catch {
          // The webhook is the authoritative path and will confirm on its own.
          settle("verifying");
        }
      },
      modal: {
        ondismiss: () =>
          settle(attemptFailed ? "failed" : "cancelled", failureReason),
      },
    },
    (response) => {
      // Razorpay lets the customer retry inside the same window, so a failed
      // attempt is only remembered here — the outcome is decided when they
      // either succeed (handler) or close the window (ondismiss).
      attemptFailed = true;
      failureReason = response.error?.description;
    }
  );
};
