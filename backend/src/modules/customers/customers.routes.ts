import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";
import { requirePermission } from "../../middlewares/requirePermission.js";
import { documentUpload } from "../../middlewares/upload.js";

import {
  addComplaintAttachment,
  addDocument,
  addNote,
  addPreferredProduct,
  createComplaint,
  getCustomer360,
  removeComplaintAttachment,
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
router.post(
  "/complaints/:complaintId/attachments",
  documentUpload.single("file"),
  addComplaintAttachment
);
router.delete("/complaints/:complaintId/attachments/:attachmentId", removeComplaintAttachment);

export default router;
