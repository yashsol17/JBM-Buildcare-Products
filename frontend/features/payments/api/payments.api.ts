import { api } from "@/lib/api";

export interface CreateRazorpayOrderResponse {
  success: boolean;
  data: {
    razorpayOrderId: string;
    amount: number;
    currency: string;
    keyId: string;
  };
}

export const createRazorpayOrder = (orderId: string) =>
  api.post<CreateRazorpayOrderResponse>(`/payments/orders/${orderId}`);

export interface VerifyPaymentInput {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export const verifyPayment = (data: VerifyPaymentInput) =>
  api.post<{ success: boolean }>("/payments/verify", data);

export const refundPayment = (paymentId: string) =>
  api.patch<{ success: boolean; data: { payment: { id: string; refundedAt: string } } }>(
    `/payments/${paymentId}/refund`
  );
