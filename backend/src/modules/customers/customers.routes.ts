import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";
import { requirePermission } from "../../middlewares/requirePermission.js";
import { documentUpload } from "../../middlewares/upload.js";

import {
  addDocument,
  addNote,
  addPreferredProduct,
  createComplaint,
  getCustomer360,
  removeDocument,
  removeNote,
  removePreferredProduct,
  updateBusinessProfile,
  updateComplaint,
} from "./customers.controller.js";

const router = Router();

router.use(authenticate, requirePermission("MANAGE_CRM"));

router.get("/:id/360", getCustomer360);
router.patch("/:id/profile", updateBusinessProfile);

router.post("/:id/preferred-products", addPreferredProduct);
router.delete("/:id/preferred-products/:productId", removePreferredProduct);

router.post("/:id/documents", documentUpload.single("file"), addDocument);
router.delete("/:id/documents/:documentId", removeDocument);

router.post("/:id/notes", addNote);
router.delete("/:id/notes/:noteId", removeNote);

router.post("/:id/complaints", createComplaint);
router.patch("/complaints/:complaintId", updateComplaint);

export default router;
