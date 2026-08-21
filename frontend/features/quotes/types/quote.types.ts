export type QuoteStatus = "PENDING" | "CONTACTED" | "CLOSED";

export interface QuoteRequestItem {
  id: string;
  productName: string;
  variantLabel: string;
  sku: string;
  quantity: number;
}

export interface QuoteRequest {
  id: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  companyName: string | null;
  notes: string | null;
  status: QuoteStatus;
  items: QuoteRequestItem[];
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}
