import { Product, ProductImage, UnitType } from "@/features/products/types/product.types";

export interface CartItemVariant {
  id: string;
  unit: UnitType;
  value: number;
  sku: string;
  price: string;
  discountPercent: number | null;
  discountAmount: string | null;
  stock: number;
  isActive: boolean;
  product: Pick<Product, "id" | "name" | "slug"> & {
    images: ProductImage[];
  };
}

export interface CartItem {
  id: string;
  variantId: string;
  quantity: number;
  variant: CartItemVariant;
}

export interface Cart {
  id: string;
  items: CartItem[];
}

export interface CartResponse {
  success: boolean;
  data: { cart: Cart };
}
