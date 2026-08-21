import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";
import { requirePermission } from "../../middlewares/requirePermission.js";
import { createAuthRateLimit } from "../../middlewares/rateLimit.js";

import { createQuote, listQuotes, updateQuote } from "./quotes.controller.js";

const router = Router();

router.use(authenticate);

// Sends an email on every call — own budget, same reasoning as /contact.
router.post("/", createAuthRateLimit(15, 60), createQuote);
router.get("/", listQuotes);
router.patch("/:id", requirePermission("MANAGE_ORDERS"), updateQuote);

export default router;
