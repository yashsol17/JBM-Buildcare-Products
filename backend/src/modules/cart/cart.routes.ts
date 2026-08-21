import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";

import {
  getCart,
  addItem,
  updateItem,
  removeItem,
} from "./cart.controller.js";

const router = Router();

router.use(authenticate);

router.get("/", getCart);
router.post("/items", addItem);
router.patch("/items/:itemId", updateItem);
router.delete("/items/:itemId", removeItem);

export default router;
