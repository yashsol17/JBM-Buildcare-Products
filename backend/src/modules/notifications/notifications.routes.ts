import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";

import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "./notifications.controller.js";

const router = Router();

router.use(authenticate);

router.get("/", listNotifications);
router.post("/read-all", markAllNotificationsRead);
router.patch("/:id/read", markNotificationRead);

export default router;
