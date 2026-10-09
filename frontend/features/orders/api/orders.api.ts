import { api, API_BASE_URL } from "@/lib/api";
import { OrderListResponse, OrderResponse } from "../types/order.types";

export interface CheckoutInput {
  addressId?: string;
  newAddress?: {
    label?: string;
    fullName: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
    country?: string;
    saveAddress?: boolean;
    latitude?: number;
    longitude?: number;
  };
  notes?: string;
}

export const checkout = (data: CheckoutInput) =>
  api.post<OrderResponse>("/orders", data);

export interface ListOrdersParams {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}

const buildQuery = (params: ListOrdersParams) => {
  const query = new URLSearchParams();
  if (params.status) query.set("status", params.status);
  if (params.search) query.set("search", params.search);
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  const qs = query.toString();
  return qs ? `?${qs}` : "";
};

export const listOrders = (params: ListOrdersParams = {}) =>
  api.get<OrderListResponse>(`/orders${buildQuery(params)}`);

export const getOrder = (id: string) => api.get<OrderResponse>(`/orders/${id}`);

export const cancelOrder = (id: string) =>
  api.patch<OrderResponse>(`/orders/${id}/cancel`);

export const updateOrderStatus = (id: string, status: string) =>
  api.patch<OrderResponse>(`/orders/${id}/status`, { status });

export interface UpdateOrderShippingInput {
  shippingName?: string;
  shippingPhone?: string;
  shippingLine1?: string;
  shippingLine2?: string | null;
  shippingCity?: string;
  shippingState?: string;
  shippingPostalCode?: string;
  shippingCountry?: string;
  notes?: string | null;
}

export const updateOrderShipping = (id: string, data: UpdateOrderShippingInput) =>
  api.patch<OrderResponse>(`/orders/${id}/shipping`, data);

export const updateOrderItemBatches = (
  id: string,
  items: { itemId: string; batchNumber: string | null }[]
) => api.patch<OrderResponse>(`/orders/${id}/batch-numbers`, { items });

export interface BuyAgainResult {
  added: { productName: string; quantity: number }[];
  skipped: { productName: string; reason: string }[];
}

export const buyAgain = (id: string) =>
  api.post<{ success: boolean; data: BuyAgainResult }>(`/orders/${id}/buy-again`);

export const getInvoiceUrl = (id: string) => `${API_BASE_URL}/orders/${id}/invoice`;
