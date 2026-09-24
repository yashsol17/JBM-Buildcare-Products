import { CustomerOrderSummary, CustomerReview, CustomerSegment } from "@/features/crm/types/crm.types";

export type BusinessType = "CONTRACTOR" | "BUILDER" | "DEALER" | "RETAILER" | "INDIVIDUAL";
export type ComplaintStatus =
  | "OPEN"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "WAITING_FOR_CUSTOMER"
  | "RESOLVED"
  | "CLOSED";
export type ComplaintCategory =
  | "PRODUCT_QUALITY"
  | "DAMAGED_DELIVERY"
  | "MISSING_ITEMS"
  | "INCORRECT_PRODUCT"
  | "PAYMENT_ISSUE"
  | "TECHNICAL_QUERY"
  | "OTHER";
export type ComplaintPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

interface StaffPerson {
  id: string;
  firstName: string;
  lastName: string;
}

export interface PreferredProduct {
  id: string;
  name: string;
  slug: string;
  status: string;
}

export interface CustomerDocument {
  id: string;
  label: string;
  url: string;
  fileType: string;
  uploadedBy: StaffPerson | null;
  createdAt: string;
}

export interface CustomerNote {
  id: string;
  note: string;
  author: StaffPerson;
  createdAt: string;
}

export interface ComplaintAttachment {
  id: string;
  url: string;
  fileType: string;
  createdAt: string;
}

export interface Complaint {
  id: string;
  subject: string;
  description: string;
  category: ComplaintCategory;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  resolution: string | null;
  resolvedAt: string | null;
  order: { id: string; orderNumber: string } | null;
  product: { id: string; name: string; slug: string } | null;
  createdBy: StaffPerson | null;
  assignedTo: StaffPerson | null;
  attachments: ComplaintAttachment[];
  createdAt: string;
}

/** The full "Customer 360°" view — the CRM's own summary profile, plus the
 *  business fields and every related record in one place. */
export interface Customer360 {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  customerSince: string;
  totalOrders: number;
  totalSpend: string;
  avgOrderValue: string;
  lastOrderAt: string | null;
  segment: CustomerSegment;
  vipOverride: boolean | null;
  orders: CustomerOrderSummary[];
  reviews: CustomerReview[];

  companyName: string | null;
  gstin: string | null;
  businessType: BusinessType | null;
  paymentTerms: string | null;
  assignedManagerId: string | null;
  assignedManager: StaffPerson | null;

  preferredProducts: PreferredProduct[];
  documents: CustomerDocument[];
  notes: CustomerNote[];
  complaints: Complaint[];
}

export interface BusinessProfileInput {
  companyName?: string;
  gstin?: string;
  businessType?: BusinessType | null;
  paymentTerms?: string;
  assignedManagerId?: string | null;
}
