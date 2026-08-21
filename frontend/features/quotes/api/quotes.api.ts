import { api } from "@/lib/api";
import { QuoteRequest } from "../types/quote.types";

export interface CreateQuoteRequestInput {
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  companyName?: string;
  notes?: string;
}

export const createQuoteRequest = (data: CreateQuoteRequestInput) =>
  api.post<{ success: boolean; data: { quote: QuoteRequest } }>("/quotes", data);

export const listQuoteRequests = () =>
  api.get<{ success: boolean; data: { quotes: QuoteRequest[] } }>("/quotes");

export const updateQuoteStatus = (id: string, status: string) =>
  api.patch<{ success: boolean; data: { quote: QuoteRequest } }>(`/quotes/${id}`, {
    status,
  });
