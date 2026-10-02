import { prisma } from "../../database/prisma.js";

/**
 * A token belongs to one device, which only ever has one logged-in account at
 * a time — if it was previously registered to a different user (a staff
 * member signed out and a different one signed in on the same phone), this
 * re-points it rather than leaving a stale row under the old owner.
 */
export const registerPushToken = async (userId: string, token: string) => {
  await prisma.pushToken.upsert({
    where: { token },
    update: { userId },
    create: { userId, token },
  });
};

export const unregisterPushToken = async (token: string) => {
  await prisma.pushToken.deleteMany({ where: { token } });
};
