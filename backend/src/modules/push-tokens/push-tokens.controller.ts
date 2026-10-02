import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";

import { registerPushTokenSchema, unregisterPushTokenSchema } from "./push-tokens.validation.js";
import * as pushTokensService from "./push-tokens.service.js";

export const registerPushToken = asyncHandler(async (req: Request, res: Response) => {
  const { token } = registerPushTokenSchema.parse(req.body);
  await pushTokensService.registerPushToken(req.user!.id, token);
  return res.status(200).json({ success: true });
});

export const unregisterPushToken = asyncHandler(async (req: Request, res: Response) => {
  const { token } = unregisterPushTokenSchema.parse(req.body);
  await pushTokensService.unregisterPushToken(token);
  return res.status(200).json({ success: true });
});
