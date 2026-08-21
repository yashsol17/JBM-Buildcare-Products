import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";
import { requirePermission } from "../../middlewares/requirePermission.js";
import { csvUpload } from "../../middlewares/upload.js";

import {
  convertLead,
  createLead,
  getLead,
  importLeads,
  listLeads,
  updateLead,
} from "./leads.controller.js";

const router = Router();

router.use(authenticate, requirePermission("MANAGE_CRM"));

router.get("/", listLeads);
router.post("/", createLead);
router.post("/import", csvUpload.single("file"), importLeads);
router.get("/:id", getLead);
router.patch("/:id", updateLead);
router.post("/:id/convert", convertLead);

export default router;
