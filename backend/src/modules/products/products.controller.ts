import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { AppError } from "../../shared/errors/AppError.js";
import { can } from "../../shared/permissions.js";
import { listStockMovements } from "../../shared/stock/stockMovement.js";

import {
  createProductSchema,
  updateProductSchema,
  createVariantSchema,
  updateVariantSchema,
  listProductsQuerySchema,
  variantsByIdsQuerySchema,
  stockHistoryQuerySchema,
  INVENTORY_ONLY_VARIANT_FIELDS,
} from "./products.validation.js";

import * as productsService from "./products.service.js";

/// Staff who may see non-public products. Inventory managers need this too —
/// otherwise they couldn't see draft/archived items they still hold stock for.
const isStaffRequest = (req: Request): boolean =>
  Boolean(
    req.user &&
      (can(req.user, "MANAGE_PRODUCTS") || can(req.user, "MANAGE_INVENTORY"))
  );

/** Who to attribute stock changes to in the audit trail. */
const actorFrom = (req: Request) => ({
  id: req.user!.id,
  name: req.user!.name,
});

/// VIP pricing is only ever merged in for a real, signed-in customer account —
/// never for a guest browsing anonymously, and never for staff previewing the
/// catalogue (who should see the true storewide price, not another account's
/// special rate).
const customerIdFor = (req: Request): string | undefined =>
  req.user && req.user.role === "USER" ? req.user.id : undefined;

/// products.routes.ts caches this response in the requesting browser for up
/// to 30s (and may serve it stale for up to 2 minutes via
/// stale-while-revalidate) — an acceptable trade-off when the response can
/// only vary by "is this staff", but a signed-in customer's price can now
/// depend on a VIP discount an admin might change at any moment. Forcing a
/// revalidation for every signed-in customer keeps that price always
/// current, while guests and staff keep the original cache for performance.
const disableCacheIfCustomer = (req: Request, res: Response) => {
  if (customerIdFor(req)) {
    res.setHeader("Cache-Control", "private, no-store");
  }
};

export const listProducts = asyncHandler(
  async (req: Request, res: Response) => {
    const query = listProductsQuerySchema.parse(req.query);
    const isPublic = !isStaffRequest(req);

    const result = await productsService.listProducts(query, isPublic, customerIdFor(req));
    disableCacheIfCustomer(req, res);

    return res.status(200).json({ success: true, ...result });
  }
);

export const getProduct = asyncHandler(
  async (req: Request, res: Response) => {
    const slug = req.params.slug as string;
    const isPublic = !isStaffRequest(req);
    const product = await productsService.getProductBySlug(slug, isPublic, customerIdFor(req));
    disableCacheIfCustomer(req, res);

    return res.status(200).json({ success: true, data: { product } });
  }
);

export const createProduct = asyncHandler(
  async (req: Request, res: Response) => {
    const data = createProductSchema.parse(req.body);
    const product = await productsService.createProduct(data, req.user!.id);

    return res.status(201).json({ success: true, data: { product } });
  }
);

export const updateProduct = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const data = updateProductSchema.parse(req.body);
    const product = await productsService.updateProduct(id, data);

    return res.status(200).json({ success: true, data: { product } });
  }
);

export const deleteProduct = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const result = await productsService.deleteProduct(id);
    return res.status(200).json(result);
  }
);

export const addVariant = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const data = createVariantSchema.parse(req.body);
    const variant = await productsService.addVariant(id, data, actorFrom(req));

    return res.status(201).json({ success: true, data: { variant } });
  }
);

export const updateVariant = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const variantId = req.params.variantId as string;
    const data = updateVariantSchema.parse(req.body);

    // The route allows either capability; narrow it here. Touching anything
    // beyond stock/threshold is catalog editing and needs MANAGE_PRODUCTS.
    const touchesCatalogFields = Object.keys(data).some(
      (key) =>
        !(INVENTORY_ONLY_VARIANT_FIELDS as readonly string[]).includes(key)
    );

    if (touchesCatalogFields && !can(req.user!, "MANAGE_PRODUCTS")) {
      throw new AppError(
        "You can only adjust stock and low-stock levels",
        403,
        "FORBIDDEN"
      );
    }

    const variant = await productsService.updateVariant(
      id,
      variantId,
      data,
      actorFrom(req)
    );

    return res.status(200).json({ success: true, data: { variant } });
  }
);

export const deleteVariant = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const variantId = req.params.variantId as string;
    const result = await productsService.deleteVariant(id, variantId);

    return res.status(200).json(result);
  }
);

export const setDatasheet = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.file) {
      throw new AppError("No PDF file provided", 400, "NO_FILE");
    }

    const id = req.params.id as string;
    const product = await productsService.setDatasheet(id, req.file);

    return res.status(200).json({ success: true, data: { product } });
  }
);

export const removeDatasheet = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const product = await productsService.removeDatasheet(id);

    return res.status(200).json({ success: true, data: { product } });
  }
);

export const addImage = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new AppError("No image file provided", 400, "NO_FILE");
  }

  const id = req.params.id as string;
  const image = await productsService.addImage(id, req.file);

  return res.status(201).json({ success: true, data: { image } });
});

export const deleteImage = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const imageId = req.params.imageId as string;
    const result = await productsService.removeImage(id, imageId);

    return res.status(200).json(result);
  }
);

export const addVideo = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new AppError("No video file provided", 400, "NO_FILE");
  }

  const id = req.params.id as string;
  const video = await productsService.addVideo(id, req.file);

  return res.status(201).json({ success: true, data: { video } });
});

export const deleteVideo = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const videoId = req.params.videoId as string;
    const result = await productsService.removeVideo(id, videoId);

    return res.status(200).json(result);
  }
);

export const getVariantsByIds = asyncHandler(
  async (req: Request, res: Response) => {
    const { ids } = variantsByIdsQuerySchema.parse(req.query);
    const variants = await productsService.getVariantsByIds(ids);

    return res.status(200).json({ success: true, data: { variants } });
  }
);

export const listInventory = asyncHandler(
  async (req: Request, res: Response) => {
    const variants = await productsService.listInventory();
    return res.status(200).json({ success: true, data: { variants } });
  }
);

export const exportInventory = asyncHandler(
  async (req: Request, res: Response) => {
    const csv = await productsService.exportInventoryCsv();

    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="inventory-${new Date().toISOString().slice(0, 10)}.csv"`
    );

    return res.status(200).send(csv);
  }
);

export const importInventory = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.file) {
      throw new AppError("No CSV file provided", 400, "NO_FILE");
    }

    const result = await productsService.importInventoryCsv(
      req.file.buffer,
      actorFrom(req)
    );

    return res.status(200).json({ success: true, data: result });
  }
);

export const listStockHistory = asyncHandler(
  async (req: Request, res: Response) => {
    const query = stockHistoryQuerySchema.parse(req.query);
    const movements = await listStockMovements(query);

    return res.status(200).json({ success: true, data: { movements } });
  }
);
