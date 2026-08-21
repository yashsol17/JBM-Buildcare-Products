import { Role } from "@prisma/client";
import { Router } from "express";

import { authenticate, optionalAuthenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";
import { privateShortCache } from "../../middlewares/cacheControl.js";

import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "./categories.controller.js";

const router = Router();

router.get("/", optionalAuthenticate, privateShortCache, listCategories);

router.post("/", authenticate, authorize(Role.ADMIN), createCategory);
router.patch("/:id", authenticate, authorize(Role.ADMIN), updateCategory);
router.delete("/:id", authenticate, authorize(Role.ADMIN), deleteCategory);

export default router;
