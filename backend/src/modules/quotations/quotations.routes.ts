import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";
import { requirePermission } from "../../middlewares/requirePermission.js";
import { createAuthRateLimit } from "../../middlewares/rateLimit.js";

import {
  convertQuotationToOrder,
  createQuotation,
  deleteQuotation,
  downloadQuotationPdf,
  downloadQuotationPdfByToken,
  getQuotation,
  getQuotationByToken,
  listQuotations,
  respondToQuotation,
  sendQuotation,
  setQuotationStatus,
  updateQuotation,
} from "./quotations.controller.js";

const router = Router();

// Public — reached only via the link staff share with a customer or lead,
// never listed or guessable. Rate-limited since it's unauthenticated and
// takes a write (accept/reject).
router.get("/view/:token", getQuotationByToken);
router.get("/view/:token/pdf", downloadQuotationPdfByToken);
router.post(
  "/view/:token/respond",
  createAuthRateLimit(20, 60),
  respondToQuotation
);

router.use(authenticate, requirePermission("MANAGE_CRM"));

router.get("/", listQuotations);
router.post("/", createQuotation);
router.get("/:id", getQuotation);
router.patch("/:id", updateQuotation);
router.delete("/:id", deleteQuotation);
router.get("/:id/pdf", downloadQuotationPdf);
router.post("/:id/send", sendQuotation);
router.patch("/:id/status", setQuotationStatus);
router.post("/:id/convert", convertQuotationToOrder);

export default router;
