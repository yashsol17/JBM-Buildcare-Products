import { prisma } from "../database/prisma.js";

/**
 * Tests run against the same local database `pnpm dev` uses (see .env) —
 * there's no separate test database yet. Every fixture here is created with
 * a random suffix and deleted by the test that made it, the same discipline
 * the scratch-test scripts already followed by hand. Nothing here ever runs
 * against production: there is no DATABASE_URL pointing at Supabase in CI or
 * in a local `pnpm test` run unless someone explicitly sets one.
 */

const rand = () => Math.random().toString(36).slice(2, 10);

export async function createTestCategory() {
  return prisma.category.create({
    data: { name: `Test Category ${rand()}`, slug: `test-category-${rand()}` },
  });
}

export async function createTestUser() {
  return prisma.user.create({
    data: {
      firstName: "Test",
      lastName: "Buyer",
      email: `test-${rand()}@example.invalid`,
      role: "USER",
      emailVerified: true,
      termsAcceptedAt: new Date(),
    },
  });
}

/** A purchasable product with one variant at the given stock level. */
export async function createTestVariant(opts: { stock: number; price?: number }) {
  const category = await createTestCategory();
  const admin = await prisma.user.findFirst({ where: { role: "ADMIN" } });
  if (!admin) throw new Error("No ADMIN user exists in this database to own test products");

  const product = await prisma.product.create({
    data: {
      name: `Test Product ${rand()}`,
      slug: `test-product-${rand()}`,
      status: "ACTIVE",
      categoryId: category.id,
      createdById: admin.id,
      variants: {
        create: {
          unit: "KG",
          value: 1,
          sku: `TEST-SKU-${rand()}`,
          price: opts.price ?? 100,
          stock: opts.stock,
        },
      },
    },
    include: { variants: true },
  });

  return { product, category, variant: product.variants[0] };
}

/** Deletes everything a `createTestVariant` + any users/carts/orders built on
 *  top of it created, in FK-safe order. Call in every test's cleanup. */
export async function cleanupTestData(opts: {
  userIds?: string[];
  productId?: string;
  categoryId?: string;
}) {
  const { userIds = [], productId, categoryId } = opts;

  if (userIds.length > 0) {
    await prisma.orderItem.deleteMany({ where: { order: { userId: { in: userIds } } } });
    await prisma.payment.deleteMany({ where: { order: { userId: { in: userIds } } } });
    await prisma.order.deleteMany({ where: { userId: { in: userIds } } });
    await prisma.cartItem.deleteMany({ where: { cart: { userId: { in: userIds } } } });
    await prisma.cart.deleteMany({ where: { userId: { in: userIds } } });
    await prisma.stockMovement.updateMany({
      where: { userId: { in: userIds } },
      data: { userId: null },
    });
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  }

  if (productId) {
    await prisma.stockMovement.deleteMany({ where: { variant: { productId } } });
    await prisma.productVariant.deleteMany({ where: { productId } });
    await prisma.product.delete({ where: { id: productId } }).catch(() => undefined);
  }

  if (categoryId) {
    await prisma.category.delete({ where: { id: categoryId } }).catch(() => undefined);
  }
}
