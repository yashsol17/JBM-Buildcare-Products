import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";

import { registerPushToken, unregisterPushToken } from "./push-tokens.controller.js";

const router = Router();

router.use(authenticate);

router.post("/", registerPushToken);
router.delete("/", unregisterPushToken);

export default router;
