/**
 * Rebuilds the marketing brochure (one full-bleed page per product) from
 * whatever's live on the site right now, reusing current packaging photos
 * the user supplied in backend/assets/brochure-photos/ (plain "dolphin" /
 * "J.K. Gold" branding) instead of the old brochure's discontinued
 * Royal/Asiapex/Top-cem/Jointex sub-brand photography. A handful of
 * products without a current photo fall back to the old brochure's photo
 * (tile adhesive, block jointing mortar, ready mix plaster, wall texture)
 * or render as a text-only card (HackAid Plast, Polymer Modified Putty).
 *
 * Run with: `npx tsx src/scripts/generateBrochure.ts` from backend/.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { prisma } from "../database/prisma.js";
import { buildBrochurePdf, type BrochureProduct } from "../shared/pdf/brochure.js";

const PHOTOS_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../assets/brochure-photos"
);
const photo = (file: string) => path.join(PHOTOS_DIR, file);

/** Product name (as stored in the DB) -> photo file. Names not listed here
 *  get no photo (text-only card) unless they match a fallback below. */
const PHOTO_BY_NAME: Record<string, string> = {
  "Damp Proof": photo("damp_proof.jpg"),
  "Epoxy Putty": photo("epoxy_putty.jpg"),
  "GSB Sand": photo("gsb_sand.jpg"),
  "Grit Sand": photo("grit_sand.jpg"),
  "Oil Bond Distemper": photo("oil_bond_distemper.jpg"),
  "Acrylic Putty": photo("acrylic_putty.jpg"),
  "Dry Wall Putty (Coarse)": photo("dry_wall_putty_coarse.jpg"),
  "Dry Wall Putty (Fine)": photo("dry_wall_putty_fine.jpg"),
  "Grout (Cement)": photo("grout_cement.jpg"),
  "Grout (Epoxy)": photo("grout_epoxy.jpg"),
  "Tractor Emulsion": photo("tractor_emulsion.jpg"),
  "White Cement Paint": photo("white_cement_paint.jpg"),
  "Ace": photo("ace.jpg"),
  "Cement Paint": photo("cement_paint.jpg"),
  "Luster": photo("luster.jpg"),
  "Apex": photo("apex.jpg"),
  "Murum Sand": photo("murum_sand.jpg"),
  "River Sand": photo("river_sand.jpg"),
  "Rubble Sand": photo("rubble_sand.jpg"),
  "WMM Sand": photo("wmm_sand.jpg"),
  "AAC Blocks": photo("aac_blocks.jpg"),
  "Burnt Silica Sand": photo("burnt_silica_sand.jpg"),
  "Crush Sand": photo("crush_sand.jpg"),
  "GP2": photo("gp2.jpg"),
  "Gypsum Powder": photo("gypsum_powder.jpg"),
  "J.K.gold Bond": photo("jk_gold_bond.jpg"),
  "Asipex Wall Putty": photo("asipex_wall_putty.jpg"),
  "Lime Plaster": photo("lime_plaster.jpg"),
  "M-Sand": photo("m_sand.jpg"),
  "Metal Sand": photo("metal_sand.jpg"),
  "Red Bricks": photo("red_bricks.jpg"),
  "Silica Sand": photo("silica_sand.jpg"),
  "Water Primer": photo("water_primer.jpg"),
  "Block Jointing Mortar": photo("fallback_block_jointing_mortar.jpg"),
  "Tile Adhesive (TYPE-1)": photo("tile_adhesive_1.jpg"),
  "Tile Adhesive (TYPE-2)": photo("tile_adhesive_2.jpg"),
  "Tile Adhesive (TYPE-3)": photo("tile_adhesive_3.jpg"),
  "Tile Adhesive (TYPE-4)": photo("tile_adhesive_4.jpg"),
  "Ready Mix Plaster (M-Sand)": photo("ready_mix_plaster.jpg"),
  "Ready Mix Plaster (Silica-Sand)": photo("ready_mix_plaster.jpg"),
  "Wall Texture Paint": photo("wall_texture.jpg"),
  "HackAid Plast": photo("hackaid_plast.jpg"),
};

const UNIT_LABELS: Record<string, string> = {
  KG: "kg", GRAM: "g", LITRE: "L", ML: "ml", PIECE: "pc", CUBIC_METRE: "m3", BAG: "bag",
};
const formatPackSize = (unit: string, value: number): string =>
  `${Number.isInteger(value) ? value : value.toFixed(2)} ${UNIT_LABELS[unit] ?? unit}`;

const sortGrades = (grades: string[]): string[] =>
  [...grades].sort((a, b) => {
    const numA = parseFloat(a);
    const numB = parseFloat(b);
    return Number.isNaN(numA) || Number.isNaN(numB) ? a.localeCompare(b) : numA - numB;
  });

/** Still a placeholder listing in the DB ("final specs pending client
 *  data") — not something to put in front of customers yet. */
const EXCLUDED_PRODUCTS = new Set(["Vivalite Gypsobond"]);

const main = async () => {
  const products = await prisma.product.findMany({
    where: { deletedAt: null, status: "ACTIVE", category: { isActive: true } },
    include: { category: { select: { name: true } }, variants: { where: { isActive: true } } },
    orderBy: [{ category: { name: "asc" } }, { createdAt: "asc" }],
  });

  const missingPhoto: string[] = [];

  const brochureProducts: BrochureProduct[] = products
    .filter((p) => p.variants.length > 0 && !EXCLUDED_PRODUCTS.has(p.name))
    .map((p) => {
      const packSizeSet = new Map<string, number>();
      const gradeSet = new Set<string>();
      for (const v of p.variants) {
        packSizeSet.set(formatPackSize(v.unit, v.value), v.value);
        if (v.grade?.trim()) gradeSet.add(v.grade.trim());
      }
      const photoPath = PHOTO_BY_NAME[p.name] ?? null;
      if (!photoPath) missingPhoto.push(p.name);

      return {
        name: p.name,
        categoryName: p.category.name,
        description: p.description,
        packSizes: [...packSizeSet.entries()].sort((a, b) => a[1] - b[1]).map(([l]) => l),
        grades: sortGrades([...gradeSet]),
        enquiryOnly: p.enquiryOnly,
        photoPath,
      };
    });

  console.log(`Building brochure: ${brochureProducts.length} products`);
  if (missingPhoto.length > 0) {
    console.log(`No photo available (text-only card): ${missingPhoto.join(", ")}`);
  }

  const doc = buildBrochurePdf(brochureProducts);

  const outDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../pdff");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "Dolphin Brochure_.pdf");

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
