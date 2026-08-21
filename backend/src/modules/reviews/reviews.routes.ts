import { Router } from "express";
import { Role } from "@prisma/client";

import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";

import {
  createReviewHandler,
  getReviewForOrderHandler,
  listAllReviewsHandler,
} from "./reviews.controller.js";

const router = Router();

router.post("/", authenticate, createReviewHandler);
router.get("/order/:orderId", authenticate, getReviewForOrderHandler);

// Admin-only feed for CRM monitoring — per-customer reviews are surfaced
// through the CRM module's customer profile instead.
router.get("/", authenticate, authorize(Role.ADMIN), listAllReviewsHandler);

export default router;
