export type ProductStatus = "DRAFT" | "ACTIVE" | "ARCHIVED";
export type UnitType =
  | "KG"
  | "GRAM"
  | "LITRE"
  | "ML"
  | "PIECE"
  | "CUBIC_METRE"
  | "BAG";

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
  /** Upper bound when the item is quoted as a range; null for a firm price. */
  priceMax: string | null;
  /** Whole-number percent off `price`; null/0 means no discount. Mutually
   *  exclusive with `discountAmount`. */
  discountPercent: number | null;
  /** Flat rupee amount off `price`; null/0 means no discount. Mutually
   *  exclusive with `discountPercent`. */
  discountAmount: string | null;
  /** Aggregate grading such as "20 mm"; null for ungraded products. */
  grade: string | null;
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

export interface ProductVideo {
  id: string;
  url: string;
  /** A still frame for thumbnails and the player's poster. */
  posterUrl: string;
  position: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  /** Translated descriptions; null when not translated yet. */
  descriptionHi: string | null;
  descriptionMr: string | null;
  /** Sold on request — no direct purchase, quote instead. */
  enquiryOnly: boolean;
  /** "Most Loved" position, lower first; null means not in Most Loved. */
  featuredRank: number | null;
  datasheetUrl: string | null;
  hsnCode: string | null;
  status: ProductStatus;
  categoryId: string;
  category: Category;
  variants: ProductVariant[];
  images: ProductImage[];
  videos: ProductVideo[];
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
