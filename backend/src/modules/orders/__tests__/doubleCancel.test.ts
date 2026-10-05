import { describe, it, expect, afterEach } from "vitest";

import { prisma } from "../../../database/prisma.js";
import { checkout, cancelOwnOrder } from "../orders.service.js";
import {
  createTestVariant,
  createTestUser,
  cleanupTestData,
} from "../../../test-support/fixtures.js";

/**
 * Regression test for the double-cancel bug found 2026-08-16 (PROJECT_MEMORY
 * v5 §6, bug #25): `cancelOwnOrder` checked the order's status outside the
 * transaction that restocks it, so two cancel requests arriving at once (a
 * double-clicked button, a retried network call) could both pass the check
 * and both restock the same order. Reproduced live: an order reserving 3
 * units, cancelled twice, took stock from 10 to 16 instead of 13.
 *
 * The fix made the status transition itself the guard — only the request
 * that actually flips the order to CANCELLED restocks it. This test exists
 * so that fix can never silently regress.
 */
describe("cancelOwnOrder — concurrent cancel requests", () => {
  let cleanup: (() => Promise<void>) | null = null;

  afterEach(async () => {
    if (cleanup) await cleanup();
    cleanup = null;
  });

  it("restocks exactly once no matter how many cancel requests arrive at once", async () => {
    const STARTING_STOCK = 10;
    const ORDER_QTY = 3;

    const { product, category, variant } = await createTestVariant({
      stock: STARTING_STOCK,
    });
    const buyer = await createTestUser();

    cleanup = () =>
      cleanupTestData({
        userIds: [buyer.id],
        productId: product.id,
        categoryId: category.id,
      });

    await prisma.cart.create({
      data: {
        userId: buyer.id,
        items: { create: { variantId: variant.id, quantity: ORDER_QTY } },
      },
    });

    const order = await checkout(buyer.id, {
      newAddress: {
        fullName: "Test Buyer",
        phone: "9999999999",
        line1: "123 Test Street",
        city: "Pune",
        state: "Maharashtra",
        postalCode: "411001",
        country: "India",
      },
    } as Parameters<typeof checkout>[1]);

    const afterOrderStock = await prisma.productVariant.findUniqueOrThrow({
      where: { id: variant.id },
    });
    expect(afterOrderStock.stock).toBe(STARTING_STOCK - ORDER_QTY);

    // Two cancel requests for the same order, fired at once.
    const results = await Promise.allSettled([
      cancelOwnOrder(buyer.id, order.id),
      cancelOwnOrder(buyer.id, order.id),
    ]);

    const succeeded = results.filter((r) => r.status === "fulfilled").length;
    const failed = results.filter((r) => r.status === "rejected").length;

    expect(succeeded).toBe(1);
    expect(failed).toBe(1);

    const finalVariant = await prisma.productVariant.findUniqueOrThrow({
      where: { id: variant.id },
    });
    // Restocked exactly once, not twice — back to the starting stock, not
    // starting + ORDER_QTY extra.
    expect(finalVariant.stock).toBe(STARTING_STOCK);
  }, 20_000);
});
