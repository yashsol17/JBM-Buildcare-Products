import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";
import { requirePermission } from "../../middlewares/requirePermission.js";

import {
  createRazorpayOrder,
  refundPayment,
  verifyPayment,
  webhook,
} from "./payments.controller.js";

const router = Router();

// No auth — Razorpay's servers call this directly, verified via signature instead.
router.post("/webhook", webhook);

router.post("/orders/:orderId", authenticate, createRazorpayOrder);

router.post("/verify", authenticate, verifyPayment);

router.patch(
  "/:paymentId/refund",
  authenticate,
  requirePermission("MANAGE_ORDERS"),
  refundPayment
);

export default router;
