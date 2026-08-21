import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";
import { requirePermission } from "../../middlewares/requirePermission.js";

import { createTask, deleteTask, listTasks, updateTask } from "./tasks.controller.js";

const router = Router();

router.use(authenticate, requirePermission("MANAGE_CRM"));

router.get("/", listTasks);
router.post("/", createTask);
router.patch("/:id", updateTask);
router.delete("/:id", deleteTask);

export default router;
