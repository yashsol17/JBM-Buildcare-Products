import { Router } from "express";
import { Role } from "@prisma/client";

import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";

import { search } from "./search.controller.js";

const router = Router();

router.get("/", authenticate, authorize(Role.ADMIN, Role.MANAGER), search);

export default router;
