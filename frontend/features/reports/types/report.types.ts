export interface ReportsSummary {
  totalRevenue: string;
  totalOrders: number;
  pendingPaymentCount: number;
  lowStockCount: number;
}

export interface TopProduct {
  productName: string;
  totalQuantity: number;
  totalRevenue: string;
}

export interface TopProductsResult {
  period: "month" | "year";
  from: string;
  to: string;
  products: TopProduct[];
}

export interface FrequentBuyer {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  orderCount: number;
  totalSpent: string;
}
