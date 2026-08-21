import { Router } from "express";

import { createAuthRateLimit } from "../../middlewares/rateLimit.js";
import { submitContact } from "./contact.controller.js";

const router = Router();

// Public and unauthenticated — each submission sends an email and creates a
// CRM lead, so it needs its own budget rather than relying on the generous
// global limiter alone.
router.post("/", createAuthRateLimit(10, 60), submitContact);

export default router;
