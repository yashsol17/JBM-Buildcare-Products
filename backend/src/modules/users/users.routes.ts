import { Role } from "@prisma/client";
import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";

import { listStaff, createStaff, updateStaff } from "./users.controller.js";

const router = Router();

router.use(authenticate, authorize(Role.ADMIN));

router.get("/", listStaff);
router.post("/", createStaff);
router.patch("/:id", updateStaff);

export default router;
