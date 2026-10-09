import { Router } from "express";
import { Role } from "@prisma/client";

import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";
import { requirePermission } from "../../middlewares/requirePermission.js";
import { publicLongCache } from "../../middlewares/cacheControl.js";

import {
  addCustomerDiscount,
  getActivityLog,
  getCrossSellProducts,
  getCustomerProfile,
  getOverview,
  listAbandonedCarts,
  listCustomers,
  listPendingReviewRequests,
  removeCustomerDiscount,
  sendCartReminder,
  sendReviewRequest,
  setVipOverride,
} from "./crm.controller.js";

const router = Router();

// Public — powers the "frequently bought together" block on product pages.
// No auth-dependent variation at all, so this is safe as a *shared*
// (public, not just per-browser) cache with a longer TTL.
router.get("/cross-sell/:productId", publicLongCache, getCrossSellProducts);

router.get("/overview", authenticate, requirePermission("MANAGE_CRM"), getOverview);

router.get("/customers", authenticate, requirePermission("MANAGE_CRM"), listCustomers);
router.get(
  "/customers/:id",
  authenticate,
  requirePermission("MANAGE_CRM"),
  getCustomerProfile
);
router.patch(
  "/customers/:id/vip",
  authenticate,
  requirePermission("MANAGE_CRM"),
  setVipOverride
);
router.post(
  "/customers/:id/discounts",
  authenticate,
  requirePermission("MANAGE_CRM"),
  addCustomerDiscount
);
router.delete(
  "/customers/:id/discounts/:discountId",
  authenticate,
  requirePermission("MANAGE_CRM"),
  removeCustomerDiscount
);

router.get(
  "/abandoned-carts",
  authenticate,
  requirePermission("MANAGE_CRM"),
  listAbandonedCarts
);
router.post(
  "/abandoned-carts/:id/remind",
  authenticate,
  requirePermission("MANAGE_CRM"),
  sendCartReminder
);

router.get(
  "/review-requests",
  authenticate,
  requirePermission("MANAGE_CRM"),
  listPendingReviewRequests
);
router.post(
  "/review-requests/:id/send",
  authenticate,
  requirePermission("MANAGE_CRM"),
  sendReviewRequest
);

// Admin-only monitoring — who among the sales team sent what, and when.
router.get("/activity-log", authenticate, authorize(Role.ADMIN), getActivityLog);

export default router;
