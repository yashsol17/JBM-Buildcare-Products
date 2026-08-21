import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";

import { listNotificationsQuerySchema } from "./notifications.validation.js";
import * as notificationsService from "./notifications.service.js";

export const listNotifications = asyncHandler(
  async (req: Request, res: Response) => {
    const query = listNotificationsQuerySchema.parse(req.query);
    const result = await notificationsService.listNotifications(
      req.user!.id,
      query
    );
    return res.status(200).json({ success: true, data: result });
  }
);

export const markNotificationRead = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const notification = await notificationsService.markRead(
      req.user!.id,
      id
    );
    return res.status(200).json({ success: true, data: { notification } });
  }
);

export const markAllNotificationsRead = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await notificationsService.markAllRead(req.user!.id);
    return res.status(200).json(result);
  }
);
