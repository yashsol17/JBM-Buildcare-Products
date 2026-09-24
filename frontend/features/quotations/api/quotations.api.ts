import { api, API_BASE_URL } from "@/lib/api";
import { Quotation, QuotationInput, QuotationStatus } from "../types/quotation.types";

const buildQuery = (params: object) => {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params) as [string, string | number | undefined][]) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const qs = query.toString();
  return qs ? `?${qs}` : "";
};

export interface ListQuotationsParams {
  status?: QuotationStatus;
  search?: string;
  customerId?: string;
  page?: number;
  limit?: number;
}

export const listQuotations = (params: ListQuotationsParams = {}) =>
  api.get<{
    success: boolean;
    data: { items: Quotation[]; total: number; page: number; limit: number };
  }>(`/quotations${buildQuery(params)}`);

export const getQuotation = (id: string) =>
  api.get<{ success: boolean; data: { quotation: Quotation } }>(`/quotations/${id}`);

export const createQuotation = (data: QuotationInput) =>
  api.post<{ success: boolean; data: { quotation: Quotation } }>("/quotations", data);

export const updateQuotation = (id: string, data: QuotationInput) =>
  api.patch<{ success: boolean; data: { quotation: Quotation } }>(`/quotations/${id}`, data);

export const deleteQuotation = (id: string) =>
  api.del<{ success: boolean; message: string }>(`/quotations/${id}`);

export const sendQuotation = (id: string) =>
  api.post<{
    success: boolean;
    message: string;
    data: { quotation: Quotation; viewUrl: string };
  }>(`/quotations/${id}/send`);

export const setQuotationStatus = (
  id: string,
  status: QuotationStatus,
  rejectionReason?: string
) =>
  api.patch<{ success: boolean; data: { quotation: Quotation } }>(`/quotations/${id}/status`, {
    status,
    rejectionReason,
  });

export const convertQuotationToOrder = (id: string) =>
  api.post<{
    success: boolean;
    message: string;
    data: { order: { id: string; orderNumber: string }; quotationId: string };
  }>(`/quotations/${id}/convert`);

export const getQuotationPdfUrl = (id: string) => `${API_BASE_URL}/quotations/${id}/pdf`;

/* ===========================================================
   PUBLIC — the customer's own view of a quotation, via its link.
   No login, so these never send auth cookies or trigger a refresh.
=========================================================== */

export const getQuotationByToken = (token: string) =>
  api.get<{ success: boolean; data: { quotation: Quotation } }>(`/quotations/view/${token}`);

export const respondToQuotation = (
  token: string,
  action: "accept" | "reject",
  rejectionReason?: string
) =>
  api.post<{ success: boolean; data: { quotation: Quotation } }>(
    `/quotations/view/${token}/respond`,
    { action, rejectionReason }
  );

export const getPublicQuotationPdfUrl = (token: string) =>
  `${API_BASE_URL}/quotations/view/${token}/pdf`;
