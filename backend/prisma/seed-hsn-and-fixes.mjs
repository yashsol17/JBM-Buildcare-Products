/**
 * HSN codes, name corrections, category move and opening stock for sands.
 *
 * ---------------------------------------------------------------------------
 * ABOUT THE HSN CODES — READ BEFORE RELYING ON THEM
 *
 * Only two were supplied from real Tally invoices and are therefore certain:
 *
 *     3816  Block Jointing Mortar
 *     3506  J.K. Gold Bond
 *
 * Everything else here is a classification proposed from the standard Indian
 * Customs Tariff headings for each product type, following the precedent those
 * two set: cementitious dry-mix products take 3816, prepared adhesives take
 * 3506. HSN is NOT extrapolatable in general — a code follows the material and
 * its use, not the seller — so a paint and a sand land in completely different
 * chapters no matter what the rest of the catalogue uses.
 *
 * These are a starting point for your CA to confirm, not a substitute for that
 * confirmation. The code printed on a tax invoice is the seller's declaration.
 * ---------------------------------------------------------------------------
 *
 *   node prisma/seed-hsn-and-fixes.mjs
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/** Opening stock for aggregate, so the sands become orderable. */
const SAND_OPENING_STOCK = 250;

const RENAMES = [
  { slug: "greet-sand", name: "Grit Sand", newSlug: "grit-sand" },
];

const MOVES = [
  // A decorative wall coating belongs with the paints, not the putties.
  { slug: "wall-texture-paint", toCategorySlug: "paints" },
];

/**
 * slug -> { hsn, why }
 *
 * `why` is kept in the file rather than the database so whoever checks these
 * with the CA can see the reasoning behind each one.
 */
const HSN = {
  /* --- CONFIRMED from the client's own invoices ------------------------- */
  "block-jointing-mortar": { hsn: "3816", why: "CONFIRMED — from Tally invoice" },
  "jk-gold-bond": { hsn: "3506", why: "CONFIRMED — from Tally invoice" },

  /* --- Cementitious dry-mix mortars and adhesives.
         Follows the 3816 precedent set by Block Jointing Mortar, which is the
         same class of product: a bagged, polymer-modified cementitious mix. */
  "tile-adhesive-type-1": { hsn: "3816", why: "Cementitious dry-mix adhesive, as Block Jointing Mortar" },
  "tile-adhesive-type-2": { hsn: "3816", why: "Cementitious dry-mix adhesive" },
  "tile-adhesive-type-3": { hsn: "3816", why: "Cementitious dry-mix adhesive" },
  "tile-adhesive-type-4": { hsn: "3816", why: "Cementitious dry-mix adhesive" },
  "ready-mix-plaster-m-sand": { hsn: "3816", why: "Cementitious dry-mix mortar" },
  "ready-mix-plaster-silica-sand": { hsn: "3816", why: "Cementitious dry-mix mortar" },
  gp2: { hsn: "3816", why: "Non-shrink cementitious grout" },
  "grout-cement": { hsn: "3816", why: "Cement-based grout" },

  /* --- Prepared adhesives / bonding agents. 3506 precedent. */
  "hackaid-plast": { hsn: "3506", why: "Prepared adhesive / bonding agent, as J.K. Gold Bond" },

  /* --- 3214: glaziers' and painters' fillings, resin cements, and
         non-refractory surfacing preparations for walls and floors.
         This is the usual heading for wall putty in India. */
  "asipex-wall-putty": { hsn: "3214", why: "Wall putty — painters' filling / surfacing preparation" },
  "dry-wall-putty-coarse": { hsn: "3214", why: "Wall putty" },
  "dry-wall-putty-fine": { hsn: "3214", why: "Wall putty" },
  "acrylic-putty": { hsn: "3214", why: "Wall putty" },
  "polymer-modified-putty": { hsn: "3214", why: "Wall putty" },
  "epoxy-putty": { hsn: "3214", why: "Resin cement / filling compound" },
  "grout-epoxy": { hsn: "3214", why: "Resin cement" },
  "cement-paint": { hsn: "3214", why: "Non-refractory surfacing preparation" },
  "white-cement-paint": { hsn: "3214", why: "Non-refractory surfacing preparation" },
  "vivalite-gypsobond": { hsn: "3214", why: "Surfacing / bonding preparation — confirm against 3506" },
  "wall-texture-paint": { hsn: "3214", why: "Decorative surfacing preparation — confirm against 3209" },

  /* --- 3209: paints and varnishes based on synthetic polymers, dispersed
         or dissolved in an aqueous medium. All of these are water-based. */
  "water-primer": { hsn: "3209", why: "Water-based primer" },
  ace: { hsn: "3209", why: "Water-based exterior emulsion" },
  apex: { hsn: "3209", why: "Water-based exterior emulsion" },
  luster: { hsn: "3209", why: "Water-based interior finish" },
  "tractor-emulsion": { hsn: "3209", why: "Water-based interior emulsion" },
  "damp-proof": { hsn: "3209", why: "Water-based protective coating" },

  /* --- 3210: other paints and varnishes, including distempers. */
  "oil-bond-distemper": { hsn: "3210", why: "Oil-bound distemper" },

  /* --- Mineral chapters. Note these attract LOWER GST than 18% — see the
         warning printed at the end of this script. */
  "gypsum-powder": { hsn: "2520", why: "Calcined gypsum / plaster" },
  "lime-plaster": { hsn: "2522", why: "Slaked / hydraulic lime" },

  /* 2505 — natural sands of all kinds. */
  "silica-sand": { hsn: "2505", why: "Natural silica sand" },
  "river-sand": { hsn: "2505", why: "Natural river sand" },
  "burnt-silica-sand": { hsn: "2505", why: "Silica sand — confirm, heat treatment may move it to 2506" },

  /* 2517 — pebbles, gravel, broken or crushed stone, macadam. Manufactured
     and crushed aggregate sits here rather than with natural sand. */
  "m-sand": { hsn: "2517", why: "Manufactured (crushed) sand" },
  "crush-sand": { hsn: "2517", why: "Crushed stone aggregate" },
  "grit-sand": { hsn: "2517", why: "Crushed stone aggregate" },
  "gsbl-sand": { hsn: "2517", why: "Granular sub-base aggregate" },
  "wmm-sand": { hsn: "2517", why: "Wet mix macadam aggregate" },
  "rubble-sand": { hsn: "2517", why: "Broken stone / rubble" },
  "murum-sand": { hsn: "2517", why: "Murum — confirm, may fall under 2505 as natural earth" },
  "metal-sand": { hsn: "2517", why: "Crushed stone metal" },

  /* --- Articles of cement and ceramic building products. */
  "aac-blocks": { hsn: "6810", why: "Articles of cement / artificial stone" },
  "red-bricks": { hsn: "6904", why: "Ceramic building bricks" },
};

/** Headings whose GST rate is not 18%, which the invoice currently assumes. */
const NON_STANDARD_RATE = {
  2505: "5%",
  2517: "5%",
  2520: "5% or 18% depending on form",
  2522: "5%",
  6810: "12%",
  6904: "5%",
};

const main = async () => {
  /* ---- 1. renames ------------------------------------------------------ */
  for (const r of RENAMES) {
    const existing = await prisma.product.findUnique({ where: { slug: r.slug } });
    if (!existing) {
      console.log(`  rename skipped, not found: ${r.slug}`);
      continue;
    }
    await prisma.product.update({
      where: { id: existing.id },
      data: { name: r.name, slug: r.newSlug },
    });
    console.log(`  renamed "${existing.name}" -> "${r.name}"`);
  }

  /* ---- 2. category moves ---------------------------------------------- */
  for (const m of MOVES) {
    const target = await prisma.category.findUnique({
      where: { slug: m.toCategorySlug },
      select: { id: true, name: true },
    });
    const product = await prisma.product.findUnique({ where: { slug: m.slug } });
    if (!target || !product) {
      console.log(`  move skipped: ${m.slug}`);
      continue;
    }
    await prisma.product.update({
      where: { id: product.id },
      data: { categoryId: target.id },
    });
    console.log(`  moved "${product.name}" -> ${target.name}`);
  }

  /* ---- 3. opening stock on aggregate ---------------------------------- */
  const sandStock = await prisma.productVariant.updateMany({
    where: { unit: "CUBIC_METRE", product: { category: { slug: "engineering-sands" } } },
    data: { stock: SAND_OPENING_STOCK },
  });
  console.log(`\n  set stock ${SAND_OPENING_STOCK} on ${sandStock.count} sand variants`);

  /* ---- 4. HSN codes ---------------------------------------------------- */
  let set = 0;
  const missing = [];

  for (const [slug, { hsn }] of Object.entries(HSN)) {
    const product = await prisma.product.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (!product) {
      missing.push(slug);
      continue;
    }
    await prisma.product.update({ where: { id: product.id }, data: { hsnCode: hsn } });
    set += 1;
  }

  console.log(`  set HSN on ${set} product(s)`);
  if (missing.length) console.log(`  slug not found: ${missing.join(", ")}`);

  const withoutHsn = await prisma.product.findMany({
    where: { deletedAt: null, hsnCode: null },
    select: { slug: true },
  });
  console.log(
    withoutHsn.length
      ? `  STILL WITHOUT HSN: ${withoutHsn.map((p) => p.slug).join(", ")}`
      : "  every live product now has an HSN code"
  );

  /* ---- 5. rate warning ------------------------------------------------- */
  const rows = await prisma.product.findMany({
    where: { deletedAt: null, hsnCode: { in: Object.keys(NON_STANDARD_RATE) } },
    select: { name: true, hsnCode: true },
    orderBy: { hsnCode: "asc" },
  });

  if (rows.length) {
    console.log(
      "\n  ⚠  The invoice hard-codes 18% GST. These products sit under headings\n" +
        "     that are normally taxed at a different rate, so their invoices would\n" +
        "     currently over-charge tax:\n"
    );
    for (const r of rows) {
      console.log(
        `       ${r.hsnCode}  ${NON_STANDARD_RATE[r.hsnCode].padEnd(28)} ${r.name}`
      );
    }
  }
};

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
