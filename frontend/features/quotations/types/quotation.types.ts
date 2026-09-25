export type QuotationStatus =
  | "DRAFT"
  | "SENT"
  | "VIEWED"
  | "ACCEPTED"
  | "REJECTED"
  | "EXPIRED";

export interface QuotationItem {
  id: string;
  productName: string;
  variantLabel: string | null;
  sku: string | null;
  quantity: number;
  /** GST-inclusive unit rate. */
  rate: string;
  discountPercent: number;
  lineTotal: string;
  position: number;
}

export interface QuotationItemInput {
  productName: string;
  variantLabel?: string;
  sku?: string;
  quantity: number;
  rate: number;
  discountPercent?: number;
}

interface QuotationPerson {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
}

export interface Quotation {
  id: string;
  quotationNumber: string;

  customerId: string | null;
  customer: QuotationPerson | null;
  leadId: string | null;
  lead: { id: string; name: string } | null;

  customerName: string;
  companyName: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  gstin: string | null;

  shippingLine1: string | null;
  shippingLine2: string | null;
  shippingCity: string | null;
  shippingState: string | null;
  shippingPostalCode: string | null;
  shippingCountry: string | null;

  status: QuotationStatus;
  validUntil: string | null;
  creditPeriod: string | null;
  notes: string | null;

  subtotal: string;
  transportCharge: string;
  total: string;

  items: QuotationItem[];

  createdBy: { id: string; firstName: string; lastName: string };
  viewToken: string;

  sentAt: string | null;
  viewedAt: string | null;
  respondedAt: string | null;
  rejectionReason: string | null;

  convertedOrderId: string | null;
  convertedOrder: { id: string; orderNumber: string } | null;

  createdAt: string;
  updatedAt: string;
}

export interface QuotationInput {
  customerId?: string;
  leadId?: string;
  customerName: string;
  companyName?: string;
  contactPhone?: string;
  contactEmail?: string;
  gstin?: string;
  shippingLine1?: string;
  shippingLine2?: string;
  shippingCity?: string;
  shippingState?: string;
  shippingPostalCode?: string;
  shippingCountry?: string;
  validUntil?: string;
  creditPeriod?: string;
  notes?: string;
  transportCharge?: number;
  items: QuotationItemInput[];
}
