import { api } from "@/lib/api";
import { Product } from "@/features/products/types/product.types";
import {
  AbandonedCart,
  CrmActivityEntry,
  CrmOverview,
  CustomerDiscount,
  CustomerProfile,
  CustomerSegment,
  CustomerSummary,
  PendingReviewRequest,
} from "../types/crm.types";

const buildQuery = (params: object) => {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params) as [string, string | number | undefined][]) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const qs = query.toString();
  return qs ? `?${qs}` : "";
};

export const getCrmOverview = () =>
  api.get<{ success: boolean; data: CrmOverview }>("/crm/overview");

export interface ListCustomersParams {
  search?: string;
  segment?: CustomerSegment;
  page?: number;
  limit?: number;
}

export const listCustomers = (params: ListCustomersParams = {}) =>
  api.get<{
    success: boolean;
    data: { items: CustomerSummary[]; total: number; page: number; limit: number };
  }>(`/crm/customers${buildQuery(params)}`);

export const getCustomerProfile = (id: string) =>
  api.get<{ success: boolean; data: { profile: CustomerProfile } }>(
    `/crm/customers/${id}`
  );

/** true pins VIP on, false keeps it off regardless of spend, null restores automatic segmentation. */
export const setVipOverride = (id: string, vipOverride: boolean | null) =>
  api.patch<{ success: boolean; data: { profile: CustomerProfile } }>(
    `/crm/customers/${id}/vip`,
    { vipOverride }
  );

export interface AddCustomerDiscountInput {
  variantId: string;
  discountPercent?: number | null;
  discountAmount?: number | null;
}

export const addCustomerDiscount = (id: string, data: AddCustomerDiscountInput) =>
  api.post<{ success: boolean; data: { discounts: CustomerDiscount[] } }>(
    `/crm/customers/${id}/discounts`,
    data
  );

export const removeCustomerDiscount = (id: string, discountId: string) =>
  api.del<{ success: boolean; data: { discounts: CustomerDiscount[] } }>(
    `/crm/customers/${id}/discounts/${discountId}`
  );

export const listAbandonedCarts = () =>
  api.get<{ success: boolean; data: { carts: AbandonedCart[] } }>(
    "/crm/abandoned-carts"
  );

export const sendCartReminder = (cartId: string) =>
  api.post<{ success: boolean; message: string }>(
    `/crm/abandoned-carts/${cartId}/remind`
  );

export const listPendingReviewRequests = () =>
  api.get<{ success: boolean; data: { orders: PendingReviewRequest[] } }>(
    "/crm/review-requests"
  );

export const sendReviewRequest = (orderId: string) =>
  api.post<{ success: boolean; message: string }>(
    `/crm/review-requests/${orderId}/send`
  );

export const getCrossSellProducts = (productId: string, limit = 4) =>
  api.get<{ success: boolean; data: { products: Product[] } }>(
    `/crm/cross-sell/${productId}${buildQuery({ limit })}`
  );

export const getCrmActivityLog = (limit = 50) =>
  api.get<{ success: boolean; data: { activity: CrmActivityEntry[] } }>(
    `/crm/activity-log${buildQuery({ limit })}`
  );
