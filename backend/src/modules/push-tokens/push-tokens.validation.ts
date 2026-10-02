import { z } from "zod";

export const registerPushTokenSchema = z.object({
  token: z.string().trim().min(1).max(200),
});

export const unregisterPushTokenSchema = registerPushTokenSchema;

export type RegisterPushTokenInput = z.infer<typeof registerPushTokenSchema>;
