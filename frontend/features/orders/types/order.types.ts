export type OrderStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentMethod = "ONLINE" | "OFFLINE";
export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED";

export interface Payment {
  id: string;
  provider: string;
  status: PaymentStatus;
  amount: string;
  failureReason: string | null;
  refundedAt: string | null;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  variantId: string | null;
  productName: string;
  variantLabel: string;
  sku: string;
  unitPrice: string;
  quantity: number;
  lineTotal: string;
  batchNumber: string | null;
  variant: { id: string; stock: number; isActive: boolean } | null;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  total: string;
  notes: string | null;
  shippingName: string;
  shippingPhone: string;
  shippingLine1: string;
  shippingLine2: string | null;
  shippingCity: string;
  shippingState: string;
  shippingPostalCode: string;
  shippingCountry: string;
  /** Snapshotted from the address at checkout; null for orders placed
   *  before the map picker existed or where no pin was dropped. */
  shippingLatitude: number | null;
  shippingLongitude: number | null;
  items: OrderItem[];
  paymentMethod: PaymentMethod;
  payments: Payment[];
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface OrderListResponse {
  success: boolean;
  items: Order[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface OrderResponse {
  success: boolean;
  data: { order: Order };
}
