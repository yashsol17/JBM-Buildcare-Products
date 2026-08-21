export type Role = "ADMIN" | "MANAGER" | "USER";

export type Permission =
  | "MANAGE_PRODUCTS"
  | "MANAGE_INVENTORY"
  | "MANAGE_ORDERS"
  | "MANAGE_USERS"
  | "VIEW_REPORTS"
  | "MANAGE_CRM";

export const ALL_PERMISSIONS: Permission[] = [
  "MANAGE_PRODUCTS",
  "MANAGE_INVENTORY",
  "MANAGE_ORDERS",
  "MANAGE_USERS",
  "VIEW_REPORTS",
  "MANAGE_CRM",
];

export const PERMISSION_LABELS: Record<Permission, string> = {
  MANAGE_PRODUCTS: "Manage Products",
  MANAGE_INVENTORY: "Manage Inventory & Stock",
  MANAGE_ORDERS: "Manage Orders & Quotes",
  MANAGE_USERS: "Manage Staff Accounts",
  VIEW_REPORTS: "View Reports",
  MANAGE_CRM: "Sales Manager (CRM)",
};

export const PERMISSION_DESCRIPTIONS: Record<Permission, string> = {
  MANAGE_PRODUCTS: "Create, edit and delete products, categories and images",
  MANAGE_INVENTORY: "Adjust stock levels, low-stock alerts and CSV import/export",
  MANAGE_ORDERS: "View and update customer orders and bulk quote requests",
  MANAGE_USERS: "Add staff accounts and change their permissions",
  VIEW_REPORTS: "See revenue, best sellers and frequent buyers",
  MANAGE_CRM: "View customer profiles, recover abandoned carts and send review requests",
};

export interface SafeUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  role: Role;
  avatarUrl: string | null;
  termsAcceptedAt: string | null;
  permissions: Permission[];
}

export interface UserResponse {
  success: boolean;
  message?: string;
  data: { user: SafeUser };
}

export interface MessageResponse {
  success: boolean;
  message: string;
}
