import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";
import { requirePermission } from "../../middlewares/requirePermission.js";

import {
  getFrequentBuyers,
  getSummary,
  getTopProducts,
} from "./reports.controller.js";

const router = Router();

router.use(authenticate, requirePermission("VIEW_REPORTS"));

router.get("/summary", getSummary);
router.get("/top-products", getTopProducts);
router.get("/frequent-buyers", getFrequentBuyers);

export default router;
