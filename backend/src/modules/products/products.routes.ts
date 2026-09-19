import { Router } from "express";

import { authenticate, optionalAuthenticate } from "../../middlewares/authenticate.js";
import {
  requireAnyPermission,
  requirePermission,
} from "../../middlewares/requirePermission.js";
import { imageUpload, videoUpload, csvUpload, pdfUpload } from "../../middlewares/upload.js";
import { privateShortCache } from "../../middlewares/cacheControl.js";

import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  addVariant,
  updateVariant,
  deleteVariant,
  addImage,
  deleteImage,
  addVideo,
  deleteVideo,
  listInventory,
  exportInventory,
  importInventory,
  listStockHistory,
  getVariantsByIds,
  setDatasheet,
  removeDatasheet,
} from "./products.controller.js";

const router = Router();

// Storefront catalog reads — cached in the requesting browser only (private),
// 30s. This route also serves staff (via optionalAuthenticate — staff sees
// drafts/archived too), so a browser that just logged in as staff could
// briefly reuse a public-view response cached moments earlier on the same
// device; 30s is a deliberately short window to keep that trade-off cheap.
router.get("/", optionalAuthenticate, privateShortCache, listProducts);

// Public: lets a guest cart held in localStorage be resolved to real
// variants. Must also come before "/:slug".
router.get("/variants", getVariantsByIds);

// Must come before "/:slug" — otherwise Express matches "inventory" as a slug.
router.get(
  "/inventory",
  authenticate,
  requirePermission("MANAGE_INVENTORY"),
  listInventory
);
router.get(
  "/inventory/export",
  authenticate,
  requirePermission("MANAGE_INVENTORY"),
  exportInventory
);
router.post(
  "/inventory/import",
  authenticate,
  requirePermission("MANAGE_INVENTORY"),
  csvUpload.single("file"),
  importInventory
);
router.get(
  "/inventory/history",
  authenticate,
  requirePermission("MANAGE_INVENTORY"),
  listStockHistory
);

router.get("/:slug", optionalAuthenticate, privateShortCache, getProduct);

router.post("/", authenticate, requirePermission("MANAGE_PRODUCTS"), createProduct);
router.patch("/:id", authenticate, requirePermission("MANAGE_PRODUCTS"), updateProduct);
router.delete("/:id", authenticate, requirePermission("MANAGE_PRODUCTS"), deleteProduct);

router.post(
  "/:id/variants",
  authenticate,
  requirePermission("MANAGE_PRODUCTS"),
  addVariant
);
// Serves two capabilities: editing variant details (MANAGE_PRODUCTS) and
// adjusting stock/low-stock threshold from the Inventory page
// (MANAGE_INVENTORY). The controller narrows this per-field.
router.patch(
  "/:id/variants/:variantId",
  authenticate,
  requireAnyPermission("MANAGE_PRODUCTS", "MANAGE_INVENTORY"),
  updateVariant
);
router.delete(
  "/:id/variants/:variantId",
  authenticate,
  requirePermission("MANAGE_PRODUCTS"),
  deleteVariant
);

router.post(
  "/:id/datasheet",
  authenticate,
  requirePermission("MANAGE_PRODUCTS"),
  pdfUpload.single("datasheet"),
  setDatasheet
);
router.delete(
  "/:id/datasheet",
  authenticate,
  requirePermission("MANAGE_PRODUCTS"),
  removeDatasheet
);

router.post(
  "/:id/images",
  authenticate,
  requirePermission("MANAGE_PRODUCTS"),
  imageUpload.single("image"),
  addImage
);
router.delete(
  "/:id/images/:imageId",
  authenticate,
  requirePermission("MANAGE_PRODUCTS"),
  deleteImage
);

router.post(
  "/:id/videos",
  authenticate,
  requirePermission("MANAGE_PRODUCTS"),
  videoUpload.single("video"),
  addVideo
);
router.delete(
  "/:id/videos/:videoId",
  authenticate,
  requirePermission("MANAGE_PRODUCTS"),
  deleteVideo
);

export default router;
