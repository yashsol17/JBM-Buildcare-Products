import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";
import { requirePermission } from "../../middlewares/requirePermission.js";
import { csvUpload } from "../../middlewares/upload.js";

import {
  listRawMaterials,
  createRawMaterial,
  updateRawMaterial,
  deleteRawMaterial,
  exportRawMaterials,
  importRawMaterials,
  listRawMaterialHistory,
} from "./raw-materials.controller.js";

const router = Router();

// Everything here is staff-only — raw materials never appear on the
// storefront, so unlike products there's no public read path.
router.use(authenticate, requirePermission("MANAGE_INVENTORY"));

// Must come before "/:id" — otherwise Express matches these as an id.
router.get("/export", exportRawMaterials);
router.post("/import", csvUpload.single("file"), importRawMaterials);
router.get("/history", listRawMaterialHistory);

router.get("/", listRawMaterials);
router.post("/", createRawMaterial);
router.patch("/:id", updateRawMaterial);
router.delete("/:id", deleteRawMaterial);

export default router;
