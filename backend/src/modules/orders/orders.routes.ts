import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";
import { requirePermission } from "../../middlewares/requirePermission.js";

import {
  checkout,
  listOrders,
  getOrder,
  cancelOrder,
  updateOrderStatus,
  updateOrderShipping,
  updateOrderItemBatches,
  downloadInvoice,
  buyAgain,
} from "./orders.controller.js";

const router = Router();

router.use(authenticate);

router.get("/", listOrders);
router.post("/", checkout);
router.get("/:id", getOrder);
router.get("/:id/invoice", downloadInvoice);
router.post("/:id/buy-again", buyAgain);
router.patch("/:id/cancel", cancelOrder);
router.patch(
  "/:id/status",
  requirePermission("MANAGE_ORDERS"),
  updateOrderStatus
);
router.patch(
  "/:id/shipping",
  requirePermission("MANAGE_ORDERS"),
  updateOrderShipping
);
router.patch(
  "/:id/batch-numbers",
  requirePermission("MANAGE_ORDERS"),
  updateOrderItemBatches
);

export default router;
