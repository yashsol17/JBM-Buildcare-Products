import { Router } from "express";

import {
  register,
  loginUser,
} from "./auth.controller";

const router = Router();

router.post("/register", register);
router.post("/login", loginUser);

export default router;