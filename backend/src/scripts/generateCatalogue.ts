/**
 * Regenerates the product catalogue PDF from whatever's actually live on the
 * site right now (status ACTIVE, category active, not soft-deleted) — same
 * filter the public storefront itself uses, so this never lists a draft or
 * discontinued product. Run with: `npx tsx src/scripts/generateCatalogue.ts`
 * from the backend folder. Writes to ../pdff/ at the project root, same
 * place the previous catalogue lived.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { prisma } from "../database/prisma.js";
import {
  buildCataloguePdf,
  type CatalogueCategory,
  type CatalogueProduct,
} from "../shared/pdf/catalogue.js";

const UNIT_LABELS: Record<string, string> = {
  KG: "kg",
  GRAM: "g",
  LITRE: "L",
  ML: "ml",
  PIECE: "pc",
  CUBIC_METRE: "m3",
  BAG: "bag",
};

const formatPackSize = (unit: string, value: number): string => {
  const formatted = Number.isInteger(value) ? value : value.toFixed(2);
  return `${formatted} ${UNIT_LABELS[unit] ?? unit}`;
};

/** "10 mm" / "20 mm" sort numerically by their leading number rather than
 *  alphabetically (which would put "100 mm" before "20 mm"). */
const sortGrades = (grades: string[]): string[] =>
  [...grades].sort((a, b) => {
    const numA = parseFloat(a);
    const numB = parseFloat(b);
    if (Number.isNaN(numA) || Number.isNaN(numB)) return a.localeCompare(b);
    return numA - numB;
  });

/** Still a placeholder listing in the DB ("final specs pending client
 *  data") — not something to put in front of customers yet. */
const EXCLUDED_PRODUCTS = new Set(["Vivalite Gypsobond"]);

const main = async () => {
  const products = await prisma.product.findMany({
    where: {
      deletedAt: null,
      status: "ACTIVE",
      category: { isActive: true },
    },
    include: {
      category: { select: { name: true } },
      variants: { where: { isActive: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  const byCategory = new Map<string, CatalogueProduct[]>();

  for (const product of products) {
    if (product.variants.length === 0 || EXCLUDED_PRODUCTS.has(product.name)) continue;

    const packSizeSet = new Map<string, number>();
    const gradeSet = new Set<string>();

    for (const variant of product.variants) {
      const label = formatPackSize(variant.unit, variant.value);
      packSizeSet.set(label, variant.value);
      if (variant.grade?.trim()) gradeSet.add(variant.grade.trim());
    }

    const packSizes = [...packSizeSet.entries()]
      .sort((a, b) => a[1] - b[1])
      .map(([label]) => label);

    const catalogueProduct: CatalogueProduct = {
      name: product.name,
      description: product.description,
      enquiryOnly: product.enquiryOnly,
      packSizes,
      grades: sortGrades([...gradeSet]),
    };

    const existing = byCategory.get(product.category.name) ?? [];
    existing.push(catalogueProduct);
    byCategory.set(product.category.name, existing);
  }

  const categories: CatalogueCategory[] = [...byCategory.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, catalogueProducts]) => ({ name, products: catalogueProducts }));

  const totalProducts = categories.reduce((sum, c) => sum + c.products.length, 0);
  console.log(
    `Building catalogue: ${categories.length} categories, ${totalProducts} products`
  );

  const doc = buildCataloguePdf(categories);

  const outDir = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../../pdff"
  );
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "JBM_Buildcare_Product_Catalogue.pdf");

  await new Promise<void>((resolve, reject) => {
    const stream = fs.createWriteStream(outPath);
    doc.pipe(stream);
    doc.end();
    stream.on("finish", resolve);
    stream.on("error", reject);
  });

  console.log(`Written to ${outPath}`);
};

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
