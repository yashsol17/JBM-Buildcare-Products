import { describe, it, expect, afterEach } from "vitest";

import { prisma } from "../../../database/prisma.js";
import { checkout } from "../orders.service.js";
import {
  createTestVariant,
  createTestUser,
  cleanupTestData,
} from "../../../test-support/fixtures.js";

/**
 * Regression test for the overselling bug found 2026-08-16 (PROJECT_MEMORY
 * v5 §6, bug #24): checkout used to read `variant.stock`, check it in plain
 * JS, then decrement separately — the read took no row lock, so simultaneous
 * checkouts could all pass the check and all decrement. Reproduced live at
 * the time: 1 unit in stock, 6 simultaneous buyers, all 6 accepted, stock
 * ended at -5, in 3 out of 3 rounds.
 *
 * The fix moved the check into the UPDATE's WHERE clause
 * (`stock: { gte: qty }`), so Postgres evaluates it under the row lock. This
 * test exists so that fix can never silently regress.
 */
describe("checkout — concurrent stock claims", () => {
  let cleanup: (() => Promise<void>) | null = null;

  afterEach(async () => {
    if (cleanup) await cleanup();
    cleanup = null;
  });

  it("lets exactly as many buyers succeed as there is stock, never oversells", async () => {
    const STOCK = 1;
    const BUYERS = 6;

    const { product, category, variant } = await createTestVariant({ stock: STOCK });
    const buyers = await Promise.all(
      Array.from({ length: BUYERS }, () => createTestUser())
    );

    cleanup = () =>
      cleanupTestData({
        userIds: buyers.map((b) => b.id),
        productId: product.id,
        categoryId: category.id,
      });

    // Each buyer gets their own cart holding 1 unit of the same scarce
    // variant — the real-world shape of the bug (many different customers,
    // not one customer double-submitting).
    await Promise.all(
      buyers.map((buyer) =>
        prisma.cart.create({
          data: {
            userId: buyer.id,
            items: { create: { variantId: variant.id, quantity: 1 } },
          },
        })
      )
    );

    const checkoutInput = {
      newAddress: {
        fullName: "Test Buyer",
        phone: "9999999999",
        line1: "123 Test Street",
        city: "Pune",
        state: "Maharashtra",
        postalCode: "411001",
        country: "India",
      },
    } as Parameters<typeof checkout>[1];

    const results = await Promise.allSettled(
      buyers.map((buyer) => checkout(buyer.id, checkoutInput))
    );

    const succeeded = results.filter((r) => r.status === "fulfilled").length;
    const failed = results.filter((r) => r.status === "rejected").length;

    expect(succeeded).toBe(STOCK);
    expect(failed).toBe(BUYERS - STOCK);

    const finalVariant = await prisma.productVariant.findUniqueOrThrow({
      where: { id: variant.id },
    });
    expect(finalVariant.stock).toBe(0);
    expect(finalVariant.stock).toBeGreaterThanOrEqual(0); // never negative
  }, 20_000);
});
