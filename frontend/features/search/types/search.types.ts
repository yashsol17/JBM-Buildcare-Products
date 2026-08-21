export interface SearchProductResult {
  id: string;
  name: string;
  slug: string;
  status: string;
}

export interface SearchOrderResult {
  id: string;
  orderNumber: string;
  status: string;
  total: string;
}

export interface SearchCustomerResult {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface SearchLeadResult {
  id: string;
  name: string;
  status: string;
  companyName: string | null;
}

export interface GlobalSearchResults {
  products: SearchProductResult[];
  orders: SearchOrderResult[];
  customers: SearchCustomerResult[];
  leads: SearchLeadResult[];
}
