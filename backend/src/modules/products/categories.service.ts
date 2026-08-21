import { prisma } from "../../database/prisma.js";
import { AppError } from "../../shared/errors/AppError.js";
import { generateUniqueSlug } from "../../utils/slug.js";

import {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "./categories.validation.js";

export const listCategories = async (isPublic: boolean) => {
  return prisma.category.findMany({
    where: isPublic ? { isActive: true } : {},
    orderBy: { name: "asc" },
  });
};

const getCategoryOr404 = async (id: string) => {
  const category = await prisma.category.findUnique({ where: { id } });

  if (!category) {
    throw new AppError("Category not found", 404, "CATEGORY_NOT_FOUND");
  }

  return category;
};

export const createCategory = async (data: CreateCategoryInput) => {
  const slug = await generateUniqueSlug(data.name, async (candidate) => {
    const existing = await prisma.category.findUnique({
      where: { slug: candidate },
    });
    return !!existing;
  });

  return prisma.category.create({
    data: { name: data.name, description: data.description, slug },
  });
};

export const updateCategory = async (
  id: string,
  data: UpdateCategoryInput
) => {
  await getCategoryOr404(id);

  return prisma.category.update({
    where: { id },
    data,
  });
};

export const deleteCategory = async (id: string) => {
  await getCategoryOr404(id);

  const productCount = await prisma.product.count({
    where: { categoryId: id, deletedAt: null },
  });

  if (productCount > 0) {
    throw new AppError(
      "Cannot delete a category that still has products. Move or delete its products first.",
      409,
      "CATEGORY_HAS_PRODUCTS"
    );
  }

  await prisma.category.delete({ where: { id } });

  return { success: true, message: "Category deleted" };
};
