import { Prisma, ProductStatus } from "@prisma/client";

import { prisma } from "../../database/prisma.js";
import { AppError } from "../../shared/errors/AppError.js";
import { slugify, generateUniqueSlug } from "../../utils/slug.js";
import { toCsv, parseCsv } from "../../utils/csv.js";
import { getActiveCustomerDiscounts, mergeVariantDiscount } from "../../shared/customerDiscounts.js";
import {
  uploadImage as uploadToCloudinary,
  deleteImage as deleteFromCloudinary,
  uploadVideo as uploadVideoToCloudinary,
  deleteVideo as deleteVideoFromCloudinary,
  uploadRawFile,
  deleteRawFile,
} from "../../shared/cloudinary/cloudinary.client.js";
import {
  recordStockMovement,
  StockActor,
} from "../../shared/stock/stockMovement.js";

import {
  CreateProductInput,
  UpdateProductInput,
  CreateVariantInput,
  UpdateVariantInput,
  ListProductsQuery,
} from "./products.validation.js";

export const PRODUCT_INCLUDE = {
  category: true,
  variants: { orderBy: { value: "asc" as const } },
  images: { orderBy: { position: "asc" as const } },
  videos: { orderBy: { position: "asc" as const } },
} satisfies Prisma.ProductInclude;

/* ===========================================================
   LIST / GET
=========================================================== */

export const listProducts = async (
  query: ListProductsQuery,
  isPublic: boolean,
  customerId?: string
) => {
  const needsCategoryFilter = isPublic || Boolean(query.category);

  const where: Prisma.ProductWhereInput = {
    deletedAt: null,
    ...(needsCategoryFilter
      ? {
          category: {
            is: {
              ...(isPublic ? { isActive: true } : {}),
              ...(query.category ? { slug: query.category } : {}),
            },
          },
        }
      : {}),
    ...(isPublic
      ? { status: ProductStatus.ACTIVE }
      : query.status
        ? { status: query.status as ProductStatus }
        : {}),
    ...(query.search
      ? { name: { contains: query.search, mode: "insensitive" } }
      : {}),
    // "Most Loved" — the same curated set already pinned to the front of
    // the default listing, just filtered down to only those.
    ...(query.featured ? { featuredRank: { not: null } } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: PRODUCT_INCLUDE,
      orderBy: [
        { featuredRank: { sort: "asc", nulls: "last" } },
        { createdAt: "desc" },
      ],
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
    prisma.product.count({ where }),
  ]);

  // Bakes this specific customer's VIP pricing (if any) directly onto the
  // variants before they leave the service — see shared/customerDiscounts.ts.
  // Response is cached privately per-browser (see products.routes.ts), so
  // this never leaks into a shared cache another customer could read.
  const overrides = await getActiveCustomerDiscounts(
    customerId,
    items.flatMap((p) => p.variants.map((v) => v.id))
  );
  const mergedItems =
    overrides.size === 0
      ? items
      : items.map((p) => ({
          ...p,
          variants: p.variants.map((v) => mergeVariantDiscount(v, overrides)),
        }));

  return {
    items: mergedItems,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
};

export const getProductBySlug = async (
  slug: string,
  isPublic: boolean,
  customerId?: string
) => {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: PRODUCT_INCLUDE,
  });

  if (!product || product.deletedAt) {
    throw new AppError("Product not found", 404, "PRODUCT_NOT_FOUND");
  }

  if (
    isPublic &&
    (product.status !== ProductStatus.ACTIVE || !product.category.isActive)
  ) {
    throw new AppError("Product not found", 404, "PRODUCT_NOT_FOUND");
  }

  const overrides = await getActiveCustomerDiscounts(
    customerId,
    product.variants.map((v) => v.id)
  );
  if (overrides.size === 0) return product;

  return {
    ...product,
    variants: product.variants.map((v) => mergeVariantDiscount(v, overrides)),
  };
};

const getProductOr404 = async (id: string) => {
  const product = await prisma.product.findUnique({ where: { id } });

  if (!product || product.deletedAt) {
    throw new AppError("Product not found", 404, "PRODUCT_NOT_FOUND");
  }

  return product;
};

/* ===========================================================
   CREATE / UPDATE / DELETE
=========================================================== */

export const createProduct = async (
  data: CreateProductInput,
  userId: string
) => {
  const category = await prisma.category.findUnique({
    where: { id: data.categoryId },
  });

  if (!category) {
    throw new AppError("Category not found", 404, "CATEGORY_NOT_FOUND");
  }

  const slug = await generateUniqueSlug(data.name, async (candidate) => {
    const existing = await prisma.product.findUnique({
      where: { slug: candidate },
    });
    return !!existing;
  });

  const existingSkus = await prisma.productVariant.findMany({
    where: { sku: { in: data.variants.map((v) => v.sku) } },
    select: { sku: true },
  });

  if (existingSkus.length > 0) {
    throw new AppError(
      `SKU already in use: ${existingSkus.map((s) => s.sku).join(", ")}`,
      409,
      "SKU_TAKEN"
    );
  }

  return prisma.product.create({
    data: {
      name: data.name,
      slug,
      description: data.description,
      descriptionHi: data.descriptionHi || undefined,
      descriptionMr: data.descriptionMr || undefined,
      datasheetUrl: data.datasheetUrl || undefined,
      hsnCode: data.hsnCode || undefined,
      status: data.status as ProductStatus,
      featuredRank: data.featuredRank ?? undefined,
      enquiryOnly: data.enquiryOnly ?? undefined,
      categoryId: data.categoryId,
      createdById: userId,
      variants: {
        create: data.variants.map((v) => ({
          ...v,
          unit: v.unit as Prisma.ProductVariantCreateInput["unit"],
        })),
      },
    },
    include: PRODUCT_INCLUDE,
  });
};

export const updateProduct = async (id: string, data: UpdateProductInput) => {
  const product = await getProductOr404(id);

  if (data.categoryId) {
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });
    if (!category) {
      throw new AppError("Category not found", 404, "CATEGORY_NOT_FOUND");
    }
  }

  let slug = product.slug;
  if (data.name && slugify(data.name) !== slugify(product.name)) {
    slug = await generateUniqueSlug(data.name, async (candidate) => {
      if (candidate === product.slug) return false;
      const existing = await prisma.product.findUnique({
        where: { slug: candidate },
      });
      return !!existing;
    });
  }

  return prisma.product.update({
    where: { id },
    data: {
      ...data,
      datasheetUrl: data.datasheetUrl === "" ? null : data.datasheetUrl,
      // Blanking the box in the admin form should clear the translation, not
      // leave the previous text stranded.
      descriptionHi: data.descriptionHi === "" ? null : data.descriptionHi,
      descriptionMr: data.descriptionMr === "" ? null : data.descriptionMr,
      hsnCode: data.hsnCode === "" ? null : data.hsnCode,
      status: data.status as ProductStatus | undefined,
      slug,
    },
    include: PRODUCT_INCLUDE,
  });
};

export const deleteProduct = async (id: string) => {
  await getProductOr404(id);

  await prisma.product.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  return { success: true, message: "Product deleted" };
};

/* ===========================================================
   VARIANTS
=========================================================== */

const getVariantOr404 = async (productId: string, variantId: string) => {
  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
  });

  if (!variant || variant.productId !== productId) {
    throw new AppError("Variant not found", 404, "VARIANT_NOT_FOUND");
  }

  return variant;
};

export const addVariant = async (
  productId: string,
  data: CreateVariantInput,
  actor: StockActor
) => {
  const product = await getProductOr404(productId);

  const existingSku = await prisma.productVariant.findUnique({
    where: { sku: data.sku },
  });
  if (existingSku) {
    throw new AppError("SKU already in use", 409, "SKU_TAKEN");
  }

  const variant = await prisma.productVariant.create({
    data: {
      ...data,
      unit: data.unit as Prisma.ProductVariantCreateInput["unit"],
      productId,
    },
  });

  await recordStockMovement({
    variant,
    productName: product.name,
    previousStock: 0,
    newStock: variant.stock,
    reason: "VARIANT_CREATED",
    actor,
  });

  return variant;
};

export const updateVariant = async (
  productId: string,
  variantId: string,
  data: UpdateVariantInput,
  actor: StockActor
) => {
  const variant = await getVariantOr404(productId, variantId);

  if (data.sku && data.sku !== variant.sku) {
    const existingSku = await prisma.productVariant.findUnique({
      where: { sku: data.sku },
    });
    if (existingSku) {
      throw new AppError("SKU already in use", 409, "SKU_TAKEN");
    }
  }

  const { batchNumber, manufacturingDate, expiryDate, managerName, ...variantData } =
    data;

  // The two discount modes are mutually exclusive on the model — switching
  // to one clears any stale value left over from the other, so a variant
  // never ends up with both set at once outside of this single request.
  if (variantData.discountPercent) variantData.discountAmount = null;
  else if (variantData.discountAmount) variantData.discountPercent = null;

  const updated = await prisma.productVariant.update({
    where: { id: variantId },
    data: {
      ...variantData,
      unit: variantData.unit as Prisma.ProductVariantUpdateInput["unit"],
    },
    include: { product: { select: { name: true } } },
  });

  await recordStockMovement({
    variant: updated,
    productName: updated.product.name,
    previousStock: variant.stock,
    newStock: updated.stock,
    reason: "MANUAL_EDIT",
    batchNumber,
    manufacturingDate,
    expiryDate,
    managerName,
    actor,
  });

  return updated;
};

export const deleteVariant = async (productId: string, variantId: string) => {
  await getVariantOr404(productId, variantId);

  const remaining = await prisma.productVariant.count({
    where: { productId },
  });

  if (remaining <= 1) {
    throw new AppError(
      "A product must have at least one variant",
      409,
      "LAST_VARIANT"
    );
  }

  await prisma.productVariant.delete({ where: { id: variantId } });

  return { success: true, message: "Variant deleted" };
};

/* ===========================================================
   VIDEOS
=========================================================== */

/** Keeps a runaway number of uploads from filling the Cloudinary account. */
export const MAX_VIDEOS_PER_PRODUCT = 5;

/**
 * A Content-Type header is whatever the client says it is, so the file's own
 * opening bytes are checked. MP4 and MOV both carry an "ftyp" box at byte 4;
 * WEBM (Matroska) opens with the EBML header 1A 45 DF A3.
 */
const looksLikeVideo = (buffer: Buffer): boolean => {
  if (buffer.length < 12) return false;

  if (buffer.subarray(4, 8).toString("ascii") === "ftyp") return true;

  return (
    buffer[0] === 0x1a &&
    buffer[1] === 0x45 &&
    buffer[2] === 0xdf &&
    buffer[3] === 0xa3
  );
};

export const addVideo = async (
  productId: string,
  file: Express.Multer.File
) => {
  await getProductOr404(productId);

  if (!looksLikeVideo(file.buffer)) {
    throw new AppError(
      "That file is not a valid MP4, WEBM or MOV video",
      400,
      "INVALID_FILE_TYPE"
    );
  }

  const existingCount = await prisma.productVideo.count({
    where: { productId },
  });

  if (existingCount >= MAX_VIDEOS_PER_PRODUCT) {
    throw new AppError(
      `A product can have at most ${MAX_VIDEOS_PER_PRODUCT} videos`,
      400,
      "VIDEO_LIMIT_REACHED"
    );
  }

  const { url, publicId, posterUrl } = await uploadVideoToCloudinary(
    file.buffer,
    `jbm-buildcare/products/${productId}/videos`
  );

  return prisma.productVideo.create({
    data: { productId, url, publicId, posterUrl, position: existingCount },
  });
};

export const removeVideo = async (productId: string, videoId: string) => {
  const video = await prisma.productVideo.findUnique({
    where: { id: videoId },
  });

  if (!video || video.productId !== productId) {
    throw new AppError("Video not found", 404, "VIDEO_NOT_FOUND");
  }

  await deleteVideoFromCloudinary(video.publicId);
  await prisma.productVideo.delete({ where: { id: videoId } });

  return { success: true, message: "Video deleted" };
};

/* ===========================================================
   TECHNICAL DATA SHEET
=========================================================== */

/** %PDF- — checked because a client controls the Content-Type header. */
const PDF_MAGIC = Buffer.from("%PDF-");

export const setDatasheet = async (
  productId: string,
  file: Express.Multer.File
) => {
  const product = await getProductOr404(productId);

  if (!file.buffer.subarray(0, PDF_MAGIC.length).equals(PDF_MAGIC)) {
    throw new AppError("That file is not a valid PDF", 400, "INVALID_FILE_TYPE");
  }

  const { url, publicId } = await uploadRawFile(
    file.buffer,
    "jbm-buildcare/datasheets",
    `${product.slug}-tds`
  );

  // Only remove the previous file once the new one is safely stored, and skip
  // it when the id is unchanged — an overwrite already replaced it in place.
  if (product.datasheetPublicId && product.datasheetPublicId !== publicId) {
    await deleteRawFile(product.datasheetPublicId);
  }

  return prisma.product.update({
    where: { id: productId },
    data: { datasheetUrl: url, datasheetPublicId: publicId },
    include: PRODUCT_INCLUDE,
  });
};

export const removeDatasheet = async (productId: string) => {
  const product = await getProductOr404(productId);

  if (product.datasheetPublicId) {
    await deleteRawFile(product.datasheetPublicId);
  }

  return prisma.product.update({
    where: { id: productId },
    data: { datasheetUrl: null, datasheetPublicId: null },
    include: PRODUCT_INCLUDE,
  });
};

/* ===========================================================
   IMAGES
=========================================================== */

/**
 * Magic-byte signatures for the four raster formats the upload filter allows.
 * The multer filter checks the Content-Type header, which the client sets and
 * can therefore lie about — this checks what the bytes actually are, matching
 * what the datasheet path already does for PDFs.
 */
const IMAGE_MAGIC: { name: string; bytes: number[] }[] = [
  { name: "jpeg", bytes: [0xff, 0xd8, 0xff] },
  { name: "png", bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { name: "gif", bytes: [0x47, 0x49, 0x46, 0x38] },
];

const looksLikeImage = (buffer: Buffer): boolean => {
  if (IMAGE_MAGIC.some((sig) => sig.bytes.every((b, i) => buffer[i] === b))) {
    return true;
  }

  // WEBP is a RIFF container: "RIFF" .... "WEBP"
  return (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  );
};

export const addImage = async (
  productId: string,
  file: Express.Multer.File
) => {
  await getProductOr404(productId);

  if (!looksLikeImage(file.buffer)) {
    throw new AppError(
      "That file is not a valid JPEG, PNG, WEBP or GIF image",
      400,
      "INVALID_FILE_TYPE"
    );
  }

  const { url, publicId } = await uploadToCloudinary(
    file.buffer,
    `jbm-buildcare/products/${productId}`
  );

  const existingCount = await prisma.productImage.count({
    where: { productId },
  });

  return prisma.productImage.create({
    data: {
      productId,
      url,
      publicId,
      position: existingCount,
      isPrimary: existingCount === 0,
    },
  });
};

export const removeImage = async (productId: string, imageId: string) => {
  const image = await prisma.productImage.findUnique({
    where: { id: imageId },
  });

  if (!image || image.productId !== productId) {
    throw new AppError("Image not found", 404, "IMAGE_NOT_FOUND");
  }

  await deleteFromCloudinary(image.publicId);
  await prisma.productImage.delete({ where: { id: imageId } });

  return { success: true, message: "Image deleted" };
};

/* ===========================================================
   INVENTORY
=========================================================== */

/**
 * Resolves specific variants for a guest's locally-stored cart. Public, and
 * deliberately returns the same shape the cart API does so the frontend can
 * render a guest cart with the identical components — and with live price and
 * stock rather than whatever was cached in the browser.
 */
export const getVariantsByIds = async (ids: string[]) => {
  return prisma.productVariant.findMany({
    where: {
      id: { in: ids },
      isActive: true,
      product: { deletedAt: null, status: "ACTIVE" },
    },
    include: {
      product: {
        include: { images: { where: { isPrimary: true }, take: 1 } },
      },
    },
  });
};

export const listInventory = async () => {
  return prisma.productVariant.findMany({
    where: { product: { deletedAt: null } },
    include: {
      product: {
        select: { id: true, name: true, slug: true, status: true },
      },
    },
    orderBy: { stock: "asc" },
  });
};

export const exportInventoryCsv = async () => {
  const variants = await listInventory();

  return toCsv(
    variants.map((v) => ({
      sku: v.sku,
      product: v.product.name,
      unit: v.unit,
      value: v.value,
      stock: v.stock,
      price: v.price.toString(),
      // Blank means "use the default" — re-importing a blank leaves it unset.
      lowStockThreshold: v.lowStockThreshold ?? "",
    }))
  );
};

interface ImportInventoryResult {
  updated: string[];
  notFound: string[];
  invalid: { sku: string; reason: string }[];
}

export const importInventoryCsv = async (
  buffer: Buffer,
  actor: StockActor
): Promise<ImportInventoryResult> => {
  let rows: Record<string, string>[];

  try {
    rows = parseCsv(buffer);
  } catch {
    throw new AppError(
      "Could not parse the CSV file. Make sure it's a valid CSV with a header row.",
      400,
      "INVALID_CSV"
    );
  }

  const result: ImportInventoryResult = {
    updated: [],
    notFound: [],
    invalid: [],
  };

  for (const row of rows) {
    const sku = row.sku?.trim();

    if (!sku) {
      result.invalid.push({ sku: "(blank)", reason: "Missing SKU" });
      continue;
    }

    const variant = await prisma.productVariant.findUnique({
      where: { sku },
      include: { product: { select: { name: true } } },
    });

    if (!variant) {
      result.notFound.push(sku);
      continue;
    }

    const data: {
      stock?: number;
      price?: Prisma.Decimal | number;
      lowStockThreshold?: number | null;
    } = {};

    if (row.stock !== undefined && row.stock !== "") {
      const stock = Number(row.stock);
      if (!Number.isFinite(stock) || stock < 0 || !Number.isInteger(stock)) {
        result.invalid.push({ sku, reason: `Invalid stock value "${row.stock}"` });
        continue;
      }
      data.stock = stock;
    }

    if (row.price !== undefined && row.price !== "") {
      const price = Number(row.price);
      if (!Number.isFinite(price) || price < 0) {
        result.invalid.push({ sku, reason: `Invalid price value "${row.price}"` });
        continue;
      }
      data.price = price;
    }

    if (row.lowStockThreshold !== undefined) {
      const raw = row.lowStockThreshold.trim();

      if (raw === "") {
        // Explicitly blank clears any override, back to the global default.
        data.lowStockThreshold = null;
      } else {
        const threshold = Number(raw);
        if (
          !Number.isFinite(threshold) ||
          threshold < 0 ||
          !Number.isInteger(threshold)
        ) {
          result.invalid.push({
            sku,
            reason: `Invalid lowStockThreshold value "${row.lowStockThreshold}"`,
          });
          continue;
        }
        data.lowStockThreshold = threshold;
      }
    }

    if (Object.keys(data).length === 0) {
      result.invalid.push({
        sku,
        reason: "No stock, price or lowStockThreshold column to update",
      });
      continue;
    }

    await prisma.productVariant.update({ where: { sku }, data });

    if (data.stock !== undefined) {
      await recordStockMovement({
        variant,
        productName: variant.product.name,
        previousStock: variant.stock,
        newStock: data.stock,
        reason: "CSV_IMPORT",
        actor,
      });
    }

    result.updated.push(sku);
  }

  return result;
};
