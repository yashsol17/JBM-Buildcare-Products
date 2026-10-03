import { api, API_BASE_URL } from "@/lib/api";
import { cachedFetch, invalidateCache } from "@/lib/simpleCache";
import type { CartItemVariant } from "@/features/cart/types/cart.types";
import {
  CategoryListResponse,
  InventoryListResponse,
  Product,
  ProductListResponse,
  ProductResponse,
} from "../types/product.types";

export interface ListProductsParams {
  category?: string;
  search?: string;
  status?: string;
  /** "Most Loved" — only products with a featuredRank set. */
  featured?: boolean;
  page?: number;
  limit?: number;
}

const buildQuery = (params: ListProductsParams) => {
  const query = new URLSearchParams();
  if (params.category) query.set("category", params.category);
  if (params.search) query.set("search", params.search);
  if (params.status) query.set("status", params.status);
  if (params.featured) query.set("featured", "true");
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  const qs = query.toString();
  return qs ? `?${qs}` : "";
};

export const listProducts = (params: ListProductsParams = {}) =>
  api.get<ProductListResponse>(`/products${buildQuery(params)}`);

export const getProduct = (slug: string) =>
  api.get<ProductResponse>(`/products/${slug}`);

interface VariantInput {
  unit: string;
  value: number;
  sku: string;
  price: number;
  /** Whole-number percent off `price`; null/0 clears it. */
  discountPercent?: number | null;
  /** Flat rupee amount off `price`; null/0 clears it. */
  discountAmount?: number | null;
  stock: number;
}

export interface CreateProductInput {
  name: string;
  description?: string;
  descriptionHi?: string;
  descriptionMr?: string;
  datasheetUrl?: string;
  hsnCode?: string;
  categoryId: string;
  status?: string;
  /** "Most Loved" position, lower first. On update, null removes it. */
  featuredRank?: number | null;
  /** True hides "Add to Cart" in favour of "Request a Quote" — for an item
   *  with no fixed rate, or one that has to be confirmed per order. */
  enquiryOnly?: boolean;
  variants: VariantInput[];
}

export const createProduct = (data: CreateProductInput) =>
  api.post<ProductResponse>("/products", data);

export const updateProduct = (
  id: string,
  data: Partial<Omit<CreateProductInput, "variants">>
) => api.patch<ProductResponse>(`/products/${id}`, data);

export const deleteProduct = (id: string) =>
  api.del<{ success: boolean; message: string }>(`/products/${id}`);

export const addVariant = (productId: string, data: VariantInput) =>
  api.post<{ success: boolean; data: { variant: Product["variants"][number] } }>(
    `/products/${productId}/variants`,
    data
  );

export const updateVariant = (
  productId: string,
  variantId: string,
  data: Partial<VariantInput> & {
    isActive?: boolean;
    /** null clears the override, falling back to the global default. */
    lowStockThreshold?: number | null;
    /** Batch/lot metadata for a new stock arrival — attached to the resulting Stock History entry only. */
    batchNumber?: string;
    manufacturingDate?: string;
    expiryDate?: string;
    managerName?: string;
  }
) =>
  api.patch<{ success: boolean; data: { variant: Product["variants"][number] } }>(
    `/products/${productId}/variants/${variantId}`,
    data
  );

export const deleteVariant = (productId: string, variantId: string) =>
  api.del<{ success: boolean; message: string }>(
    `/products/${productId}/variants/${variantId}`
  );

export const uploadProductImage = (productId: string, file: File) => {
  const formData = new FormData();
  formData.append("image", file);
  return api.upload<{ success: boolean; data: { image: Product["images"][number] } }>(
    `/products/${productId}/images`,
    formData
  );
};

export const uploadProductVideo = (productId: string, file: File) => {
  const formData = new FormData();
  formData.append("video", file);
  return api.upload<{ success: boolean; data: { video: Product["videos"][number] } }>(
    `/products/${productId}/videos`,
    formData
  );
};

export const deleteProductVideo = (productId: string, videoId: string) =>
  api.del<{ success: boolean; message: string }>(
    `/products/${productId}/videos/${videoId}`
  );

export const uploadDatasheet = (productId: string, file: File) => {
  const formData = new FormData();
  formData.append("datasheet", file);
  return api.upload<ProductResponse>(`/products/${productId}/datasheet`, formData);
};

export const removeDatasheet = (productId: string) =>
  api.del<ProductResponse>(`/products/${productId}/datasheet`);

export const deleteProductImage = (productId: string, imageId: string) =>
  api.del<{ success: boolean; message: string }>(
    `/products/${productId}/images/${imageId}`
  );

const CATEGORIES_CACHE_KEY = "categories";
const CATEGORIES_CACHE_TTL_MS = 60_000;

// Categories rarely change and are fetched independently by the storefront,
// the product form's dropdown, and the admin category list — cached once in
// memory so navigating between those doesn't re-request the same list.
export const listCategories = () =>
  cachedFetch(CATEGORIES_CACHE_KEY, CATEGORIES_CACHE_TTL_MS, () =>
    api.get<CategoryListResponse>("/categories")
  );

export const createCategory = (data: { name: string; description?: string }) =>
  api
    .post<{ success: boolean; data: { category: unknown } }>("/categories", data)
    .then((res) => {
      invalidateCache(CATEGORIES_CACHE_KEY);
      return res;
    });

export const updateCategory = (
  id: string,
  data: { name?: string; description?: string; isActive?: boolean }
) =>
  api
    .patch<{ success: boolean; data: { category: unknown } }>(
      `/categories/${id}`,
      data
    )
    .then((res) => {
      invalidateCache(CATEGORIES_CACHE_KEY);
      return res;
    });

export const deleteCategory = (id: string) =>
  api.del<{ success: boolean; message: string }>(`/categories/${id}`).then((res) => {
    invalidateCache(CATEGORIES_CACHE_KEY);
    return res;
  });

export const listInventory = () =>
  api.get<InventoryListResponse>("/products/inventory");

export type StockChangeReason =
  | "MANUAL_EDIT"
  | "CSV_IMPORT"
  | "VARIANT_CREATED"
  | "ORDER_PLACED"
  | "ORDER_CANCELLED";

export interface StockMovement {
  id: string;
  variantId: string | null;
  productName: string;
  variantLabel: string;
  sku: string;
  previousStock: number;
  newStock: number;
  change: number;
  reason: StockChangeReason;
  note: string | null;
  batchNumber: string | null;
  manufacturingDate: string | null;
  expiryDate: string | null;
  managerName: string | null;
  userName: string;
  createdAt: string;
}

export const listStockHistory = (params: { variantId?: string; limit?: number } = {}) => {
  const query = new URLSearchParams();
  if (params.variantId) query.set("variantId", params.variantId);
  if (params.limit) query.set("limit", String(params.limit));
  const qs = query.toString();

  return api.get<{ success: boolean; data: { movements: StockMovement[] } }>(
    `/products/inventory/history${qs ? `?${qs}` : ""}`
  );
};

export const INVENTORY_EXPORT_URL = `${API_BASE_URL}/products/inventory/export`;

export interface ImportInventoryResult {
  updated: string[];
  notFound: string[];
  invalid: { sku: string; reason: string }[];
}

export const importInventoryCsv = (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  return api.upload<{ success: boolean; data: ImportInventoryResult }>(
    "/products/inventory/import",
    formData
  );
};

/**
 * Public lookup used to hydrate a guest's locally-stored cart with live price
 * and stock, so nothing pricing-related is ever read from the browser.
 */
export const getVariantsByIds = (ids: string[]) =>
  api.get<{ success: boolean; data: { variants: CartItemVariant[] } }>(
    `/products/variants?ids=${encodeURIComponent(ids.join(","))}`
  );
