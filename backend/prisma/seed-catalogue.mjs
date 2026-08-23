/**
 * Catalogue build-out — categories, products and variants supplied 21 Aug 2026.
 *
 * Idempotent: matches on slug and updates in place, so it is safe to re-run
 * after correcting a rate. It never touches stock on an existing variant —
 * stock is warehouse truth and belongs to the Inventory screen, not a seed.
 *
 *   node prisma/seed-catalogue.mjs
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/\(|\)|\./g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/* ===========================================================================
   CATEGORIES
   =========================================================================== */
const CATEGORIES = [
  { name: "Plaster", description: "Ready-mix plasters, gypsum and lime." },
  {
    name: "Engineering Sands",
    description: "Graded aggregate and sand, supplied by the cubic metre.",
  },
  { name: "Bonding Agents", description: "Bonding agents and plaster keys." },
  { name: "Paints", description: "Primers, emulsions and decorative finishes." },
  {
    name: "Wall Putty & Primer",
    description: "Wall putties, cement paints and surface preparation.",
  },
  { name: "Blocks & Bricks", description: "AAC blocks and bricks." },
  { name: "Fillers", description: "Grouts, filler sands and non-shrink compounds." },
];

/* ===========================================================================
   ENGINEERING SANDS

   Every sand is sold by the cubic metre at one rate, in six aggregate
   grades. The grade goes in `grade`, not in unit/value, because it is not a
   pack size — 20 mm and 40 mm of the same sand cost the same per m³.
   =========================================================================== */
const SAND_GRADES = ["10 mm", "20 mm", "40 mm", "60 mm", "80 mm", "100 mm"];

const SANDS = [
  { name: "M-Sand", code: "MSD", price: 8000 },
  { name: "Crush Sand", code: "CRS", price: 8000 },
  { name: "Greet Sand", code: "GRT", price: 6000 },
  { name: "GSBL Sand", code: "GSBL", price: 5800 },
  { name: "WMM Sand", code: "WMM", price: 5800 },
  { name: "Rubble Sand", code: "RBL", price: 5400 },
  { name: "Murum Sand", code: "MRM", price: 6000 },
  { name: "Metal Sand", code: "MTL", price: 8000 },
];

const sandProduct = ({ name, code, price }) => ({
  name,
  category: "Engineering Sands",
  description: `${name} supplied by the cubic metre in ${SAND_GRADES.length} aggregate grades — ${SAND_GRADES.join(", ")}. Rate is per m³ and is the same across grades. Delivered loose to site; contact us to confirm lead time for large volumes.`,
  variants: SAND_GRADES.map((grade, i) => ({
    unit: "CUBIC_METRE",
    value: 1,
    grade,
    sku: `${code}-${grade.replace(/\s+/g, "")}`,
    price,
    stock: 0,
    lowStockThreshold: 0,
    order: i,
  })),
});

/* ===========================================================================
   PRODUCTS
   =========================================================================== */
const PRODUCTS = [
  /* ------------------------------------------------------------- Plaster */
  {
    name: "Ready Mix Plaster (M-Sand)",
    category: "Plaster",
    description:
      "Single-component, ready-to-use plaster made with manufactured sand, for internal and external plaster work. Replaces traditional cement-sand plaster with consistent quality batch to batch, low rebound loss, better coverage and a good finish. Apply in two layers after levelling.",
    variants: [{ unit: "KG", value: 40, sku: "RMP-MSAND-40", price: 230 }],
  },
  {
    name: "Ready Mix Plaster (Silica-Sand)",
    category: "Plaster",
    description:
      "Single-component, ready-to-use plaster made with silica sand, for internal and external plaster work. The silica grade gives a finer, brighter finish than M-sand and is preferred where the plaster is left exposed or receives a thin putty coat.",
    variants: [{ unit: "KG", value: 40, sku: "RMP-SILICA-40", price: 280 }],
  },
  {
    name: "Gypsum Powder",
    category: "Plaster",
    description:
      "Gypsum plaster powder for smooth internal wall and ceiling finishing. Sets faster than cement plaster, needs no curing with water, and leaves a level surface ready for putty or paint.",
    variants: [{ unit: "KG", value: 25, sku: "GYP-25", price: 275 }],
  },
  {
    name: "Lime Plaster",
    category: "Plaster",
    description:
      "Lime-based plaster for traditional and restoration work. Breathable and flexible, it suits older masonry where a cement plaster would trap moisture and crack.",
    variants: [{ unit: "KG", value: 25, sku: "LIME-25", price: 1500 }],
  },

  /* ------------------------------------------------- Engineering Sands */
  ...SANDS.map(sandProduct),

  /* ------------------------------------------------------ Bonding Agents */
  {
    name: "J.K. Gold Bond",
    category: "Bonding Agents",
    hsnCode: "3506",
    description:
      "Bonding agent for plaster and masonry, supplied in 1, 5, 10 and 20 kg packs. Rate is ₹125 per kg across all pack sizes.",
    variants: [
      { unit: "KG", value: 1, sku: "JKGB-1", price: 125 },
      { unit: "KG", value: 5, sku: "JKGB-5", price: 625 },
      { unit: "KG", value: 10, sku: "JKGB-10", price: 1250 },
      { unit: "KG", value: 20, sku: "JKGB-20", price: 2500 },
    ],
  },

  /* -------------------------------------------------------------- Paints
     Rates not yet supplied — quote-only until they are.                   */
  ...[
    ["Water Primer", "Water-based primer for interior and exterior walls, sealing the surface before the finish coat."],
    ["Oil Bond Distemper", "Oil-bound distemper for interior walls, giving a washable matt finish at an economical rate."],
    ["Ace", "Exterior emulsion for general-purpose outside wall painting, with weather and UV resistance."],
    ["Apex", "Premium exterior emulsion with longer weather protection and better colour retention than standard exterior grades."],
    ["Luster", "Interior luster finish — a soft sheen that is easier to wipe clean than a matt emulsion."],
    ["Tractor Emulsion", "Interior emulsion for everyday wall painting, with good coverage and a smooth matt finish."],
    ["Damp Proof", "Damp-proof coating for walls affected by rising or penetrating moisture, applied before the decorative finish."],
  ].map(([name, description]) => ({
    name,
    category: "Paints",
    description,
    enquiryOnly: true,
    variants: [
      { unit: "KG", value: 1, sku: `PAINT-${slugify(name).toUpperCase()}`, price: 0 },
    ],
  })),

  /* ------------------------------------------------- Wall Putty & Primer */
  ...[
    ["Dry Wall Putty (Coarse)", "Coarse-grade dry wall putty for levelling rougher plaster before the finish coat."],
    ["Dry Wall Putty (Fine)", "Fine-grade dry wall putty for the final smooth coat ahead of painting."],
    ["Acrylic Putty", "Ready-to-use acrylic putty with good flexibility, suited to interior walls and ceilings."],
    ["Cement Paint", "Cement-based paint for exterior masonry, breathable and economical over large areas."],
    ["White Cement Paint", "White cement paint giving a bright base coat on exterior and interior masonry."],
    ["Epoxy Putty", "Two-part epoxy putty for filling and repairing where high strength and chemical resistance are needed."],
    ["Polymer Modified Putty", "Polymer-modified putty with improved adhesion and water resistance over standard white cement putty."],
  ].map(([name, description]) => ({
    name,
    category: "Wall Putty & Primer",
    description,
    enquiryOnly: true,
    variants: [
      { unit: "KG", value: 1, sku: `PUTTY-${slugify(name).toUpperCase()}`, price: 0 },
    ],
  })),

  /* ------------------------------------------------------ Blocks & Bricks */
  {
    name: "AAC Blocks",
    category: "Blocks & Bricks",
    description:
      "Autoclaved aerated concrete blocks, supplied by the cubic metre. Lighter than conventional masonry with better thermal insulation, and laid with thin-bed block jointing mortar rather than cement-sand.",
    variants: [{ unit: "CUBIC_METRE", value: 1, sku: "AAC-M3", price: 4250 }],
  },
  {
    name: "Red Bricks",
    category: "Blocks & Bricks",
    description:
      "Traditional fired clay bricks, sold per piece. The rate varies with grade and order size — request a quote and we will confirm it for your quantity.",
    enquiryOnly: true,
    variants: [
      { unit: "PIECE", value: 1, sku: "BRICK-RED", price: 10, priceMax: 15 },
    ],
  },

  /* ------------------------------------------------------------- Fillers */
  {
    name: "Grout (Cement)",
    category: "Fillers",
    description:
      "Cement-based tile and joint grout. The rate depends on grade and pack size — request a quote for your requirement.",
    enquiryOnly: true,
    variants: [{ unit: "KG", value: 1, sku: "GROUT-CEM", price: 20, priceMax: 100 }],
  },
  {
    name: "Grout (Epoxy)",
    category: "Fillers",
    description:
      "Two-part epoxy grout for joints needing stain, chemical and water resistance — wet areas, kitchens and industrial floors. Rate depends on grade and pack size.",
    enquiryOnly: true,
    variants: [{ unit: "KG", value: 1, sku: "GROUT-EPX", price: 300, priceMax: 900 }],
  },
  {
    name: "Silica Sand",
    category: "Fillers",
    description:
      "Graded silica sand used as a filler in plasters, putties and grouts. Rate depends on grade and volume.",
    enquiryOnly: true,
    variants: [{ unit: "KG", value: 1, sku: "FILL-SILICA", price: 3.5, priceMax: 5 }],
  },
  {
    name: "River Sand",
    category: "Fillers",
    description:
      "Natural river sand for mortar and plaster mixes. Rate depends on grade and volume.",
    enquiryOnly: true,
    variants: [{ unit: "KG", value: 1, sku: "FILL-RIVER", price: 3.5, priceMax: 5 }],
  },
  {
    name: "Burnt Silica Sand",
    category: "Fillers",
    description:
      "Heat-treated silica sand used where a dry, consistent filler is needed in dry-mix products.",
    variants: [{ unit: "KG", value: 1, sku: "FILL-BURNTSILICA", price: 1 }],
  },
  {
    name: "GP2",
    category: "Fillers",
    description:
      "GP2 non-shrink cementitious grout for structural filling — machine bases, anchor bolts and column pockets. Sold by the bag; rate depends on grade and order size.",
    enquiryOnly: true,
    variants: [{ unit: "BAG", value: 1, sku: "GP2-BAG", price: 500, priceMax: 900 }],
  },
];

/* ===========================================================================
   RENAMES AND RETIREMENTS
   =========================================================================== */
const RENAMES = [
  {
    fromSlug: "hackplast-guard",
    name: "HackAid Plast",
    slug: "hackaid-plast",
    category: "Bonding Agents",
    // 20 kg at Rs.225/kg
    variants: [{ sku: "HACKAID-20", unit: "KG", value: 20, price: 4500 }],
  },
];

const RETIRE = ["dolphin-ready-mix-plaster"];

/* ===========================================================================
   RUN
   =========================================================================== */
const main = async () => {
  const admin = await prisma.user.findFirst({
    where: { role: "ADMIN", deletedAt: null },
    select: { id: true },
  });
  if (!admin) throw new Error("No admin user found to own the new products");

  // ---- categories ---------------------------------------------------------
  const categoryIds = new Map();
  for (const c of CATEGORIES) {
    const slug = slugify(c.name);
    const row = await prisma.category.upsert({
      where: { slug },
      update: { name: c.name, description: c.description, isActive: true },
      create: { name: c.name, slug, description: c.description },
      select: { id: true, name: true },
    });
    categoryIds.set(c.name, row.id);
  }
  console.log(`categories ready: ${CATEGORIES.length}`);

  // ---- renames ------------------------------------------------------------
  for (const r of RENAMES) {
    const existing = await prisma.product.findUnique({
      where: { slug: r.fromSlug },
      include: { variants: true },
    });
    if (!existing) {
      console.log(`  rename skipped, not found: ${r.fromSlug}`);
      continue;
    }

    await prisma.product.update({
      where: { id: existing.id },
      data: {
        name: r.name,
        slug: r.slug,
        categoryId: categoryIds.get(r.category) ?? existing.categoryId,
      },
    });

    for (const v of r.variants) {
      const match = existing.variants[0];
      if (match) {
        await prisma.productVariant.update({
          where: { id: match.id },
          data: { unit: v.unit, value: v.value, price: v.price, sku: v.sku },
        });
      }
    }
    console.log(`  renamed ${r.fromSlug} -> ${r.slug} @ ₹${r.variants[0].price}`);
  }

  // ---- retirements --------------------------------------------------------
  for (const slug of RETIRE) {
    const p = await prisma.product.findUnique({ where: { slug } });
    if (!p || p.deletedAt) continue;
    await prisma.product.update({
      where: { id: p.id },
      data: { deletedAt: new Date(), status: "ARCHIVED" },
    });
    console.log(`  retired ${slug}`);
  }

  // ---- products -----------------------------------------------------------
  let created = 0;
  let updated = 0;

  for (const p of PRODUCTS) {
    const slug = slugify(p.name);
    const categoryId = categoryIds.get(p.category);
    if (!categoryId) throw new Error(`Unknown category: ${p.category}`);

    const existing = await prisma.product.findUnique({
      where: { slug },
      include: { variants: true },
    });

    const data = {
      name: p.name,
      description: p.description,
      categoryId,
      enquiryOnly: Boolean(p.enquiryOnly),
      status: "ACTIVE",
      ...(p.hsnCode ? { hsnCode: p.hsnCode } : {}),
    };

    const product = existing
      ? await prisma.product.update({
          where: { id: existing.id },
          data: { ...data, deletedAt: null },
        })
      : await prisma.product.create({
          data: { ...data, slug, createdById: admin.id },
        });

    existing ? (updated += 1) : (created += 1);

    for (const v of p.variants) {
      const found = await prisma.productVariant.findUnique({
        where: { sku: v.sku },
      });

      const variantData = {
        unit: v.unit,
        value: v.value,
        price: v.price,
        priceMax: v.priceMax ?? null,
        grade: v.grade ?? null,
        isActive: true,
      };

      if (found) {
        // Stock is deliberately not written — it belongs to Inventory.
        await prisma.productVariant.update({
          where: { id: found.id },
          data: variantData,
        });
      } else {
        await prisma.productVariant.create({
          data: { ...variantData, sku: v.sku, stock: v.stock ?? 0, productId: product.id },
        });
      }
    }
  }

  console.log(`\nproducts created: ${created}, updated: ${updated}`);

  // ---- summary ------------------------------------------------------------
  const cats = await prisma.category.findMany({
    where: { isActive: true },
    include: {
      products: {
        where: { deletedAt: null },
        include: { variants: true },
      },
    },
    orderBy: { name: "asc" },
  });

  console.log("\n--- catalogue ---");
  for (const c of cats) {
    const variants = c.products.reduce((n, p) => n + p.variants.length, 0);
    console.log(`${c.name}: ${c.products.length} products, ${variants} variants`);
  }
};

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
