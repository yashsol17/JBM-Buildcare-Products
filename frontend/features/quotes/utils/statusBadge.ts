import { QuoteStatus } from "../types/quote.types";

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  PENDING: "Pending",
  CONTACTED: "Contacted",
  CLOSED: "Closed",
};

export const QUOTE_STATUS_STYLES: Record<QuoteStatus, string> = {
  PENDING: "bg-orange-100 text-orange-700",
  CONTACTED: "bg-blue-100 text-blue-700",
  CLOSED: "bg-ink-100 text-ink-500",
};
