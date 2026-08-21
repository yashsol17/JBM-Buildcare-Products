import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";

import {
  listAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
} from "./addresses.controller.js";

const router = Router();

router.use(authenticate);

router.get("/", listAddresses);
router.post("/", createAddress);
router.patch("/:id", updateAddress);
router.delete("/:id", deleteAddress);

export default router;
