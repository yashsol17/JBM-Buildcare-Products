import { prisma } from "../../database/prisma.js";
import { AppError } from "../../shared/errors/AppError.js";

import {
  CreateAddressInput,
  UpdateAddressInput,
} from "./addresses.validation.js";

export const listAddresses = async (userId: string) => {
  return prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
};

const getOwnedAddressOr404 = async (userId: string, id: string) => {
  const address = await prisma.address.findUnique({ where: { id } });

  if (!address || address.userId !== userId) {
    throw new AppError("Address not found", 404, "ADDRESS_NOT_FOUND");
  }

  return address;
};

const clearOtherDefaults = async (userId: string, exceptId: string) => {
  await prisma.address.updateMany({
    where: { userId, id: { not: exceptId } },
    data: { isDefault: false },
  });
};

export const createAddress = async (
  userId: string,
  data: CreateAddressInput
) => {
  const isFirstAddress =
    (await prisma.address.count({ where: { userId } })) === 0;
  const isDefault = Boolean(data.isDefault) || isFirstAddress;

  const address = await prisma.address.create({
    data: { ...data, userId, isDefault },
  });

  if (isDefault) {
    await clearOtherDefaults(userId, address.id);
  }

  return address;
};

export const updateAddress = async (
  userId: string,
  id: string,
  data: UpdateAddressInput
) => {
  await getOwnedAddressOr404(userId, id);

  const updated = await prisma.address.update({ where: { id }, data });

  if (data.isDefault) {
    await clearOtherDefaults(userId, id);
  }

  return updated;
};

export const deleteAddress = async (userId: string, id: string) => {
  await getOwnedAddressOr404(userId, id);
  await prisma.address.delete({ where: { id } });
  return { success: true, message: "Address deleted" };
};
