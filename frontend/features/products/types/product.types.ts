export type ProductStatus = "DRAFT" | "ACTIVE" | "ARCHIVED";
export type UnitType = "KG" | "GRAM" | "LITRE" | "ML" | "PIECE";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isActive: boolean;
}

export interface ProductVariant {
  id: string;
  unit: UnitType;
  value: number;
  sku: string;
  price: string;
  stock: number;
  isActive: boolean;
  /** Admin-set low-stock trigger; null means use the global default. */
  lowStockThreshold: number | null;
}

export interface ProductImage {
  id: string;
  url: string;
  publicId: string;
  position: number;
  isPrimary: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  datasheetUrl: string | null;
  hsnCode: string | null;
  status: ProductStatus;
  categoryId: string;
  category: Category;
  variants: ProductVariant[];
  images: ProductImage[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductListResponse {
  success: boolean;
  items: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ProductResponse {
  success: boolean;
  data: { product: Product };
}

export interface CategoryListResponse {
  success: boolean;
  data: { categories: Category[] };
}

export interface InventoryVariant extends ProductVariant {
  productId: string;
  product: {
    id: string;
    name: string;
    slug: string;
    status: ProductStatus;
  };
}

export interface InventoryListResponse {
  success: boolean;
  data: { variants: InventoryVariant[] };
}
