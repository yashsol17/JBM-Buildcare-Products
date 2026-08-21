import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";
import { requirePermission } from "../../middlewares/requirePermission.js";
import { createBatch, getBatch } from "./batches.controller.js";

const router = Router();

// Public — no login required, so a printed QR is scannable by anyone.
router.get("/:id", getBatch);

router.post(
  "/",
  authenticate,
  requirePermission("MANAGE_INVENTORY"),
  createBatch
);

export default router;
