export type CustomerSegment = "VIP" | "AT_RISK" | "NEW" | "REGULAR" | "NO_ORDERS";

export interface CustomerSummary {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  totalOrders: number;
  totalSpend: string;
  avgOrderValue: string;
  lastOrderAt: string | null;
  segment: CustomerSegment;
  /** Staff-set VIP override: true pins VIP on, false keeps it off, null is automatic. */
  vipOverride: boolean | null;
}

export interface CustomerOrderSummary {
  id: string;
  orderNumber: string;
  status: string;
  total: string;
  createdAt: string;
  deliveredAt: string | null;
}

export interface CustomerReview {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  order: { orderNumber: string };
}

export interface CustomerDiscount {
  id: string;
  discountPercent: number | null;
  discountAmount: string | null;
  variant: {
    id: string;
    unit: string;
    value: number;
    grade: string | null;
    price: string;
    product: { id: string; name: string };
  };
}

export interface CustomerProfile {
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
  /** Staff-set VIP override: true pins VIP on, false keeps it off, null is automatic. */
  vipOverride: boolean | null;
  orders: CustomerOrderSummary[];
  reviews: CustomerReview[];
  /** Only actually applied at checkout while vipOverride is true — see VipStatusControl. */
  discounts: CustomerDiscount[];
}

export interface AbandonedCartItem {
  productName: string;
  variantLabel: string;
  quantity: number;
}

export interface AbandonedCart {
  id: string;
  user: { id: string; firstName: string; lastName: string; email: string };
  updatedAt: string;
  reminderSentAt: string | null;
  /** How many of the 3 automated reminders (3h / +24h / +48h) have gone out. */
  reminderCount: number;
  canSendReminder: boolean;
  itemCount: number;
  estimatedValue: string;
  items: AbandonedCartItem[];
}

export interface PendingReviewRequest {
  orderId: string;
  orderNumber: string;
  deliveredAt: string;
  total: string;
  user: { id: string; firstName: string; lastName: string; email: string };
}

export interface CrmOverview {
  totalCustomers: number;
  segmentCounts: Record<CustomerSegment, number>;
  abandonedCartCount: number;
  abandonedCartValue: string;
  pendingReviewRequestCount: number;
  remindersSentThisWeek: number;
  reviewRequestsSentThisWeek: number;
}

export type CrmActivityAction = "CART_REMINDER_SENT" | "REVIEW_REQUEST_SENT";

export interface CrmActivityEntry {
  id: string;
  action: CrmActivityAction;
  userName: string;
  customerName: string;
  customerEmail: string;
  targetId: string;
  note: string | null;
  createdAt: string;
}
