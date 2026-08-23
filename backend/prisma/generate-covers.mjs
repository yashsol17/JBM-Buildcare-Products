/**
 * Uploads generated cover images to Cloudinary and attaches them as the
 * primary image for products that have no photograph.
 *
 * Run the Python generator first — it writes the PNGs this reads:
 *     python covers_run.py
 *
 * Then:
 *     node prisma/generate-covers.mjs
 *
 * Idempotent: a product that already has an image is skipped, so this can
 * never displace a real photograph.
 */
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { v2 as cloudinary } from "cloudinary";
import "dotenv/config";

const prisma = new PrismaClient();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const COVER_DIR = process.argv[2];
if (!COVER_DIR) {
  console.error("usage: node prisma/generate-covers.mjs <dir-of-pngs>");
  process.exit(1);
}

const upload = (buffer, folder, publicId) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, public_id: publicId, resource_type: "image", overwrite: true },
      (error, result) => (error || !result ? reject(error) : resolve(result))
    );
    stream.end(buffer);
  });

const main = async () => {
  const products = await prisma.product.findMany({
    where: { deletedAt: null },
    include: { images: true },
    orderBy: { name: "asc" },
  });

  let attached = 0;
  let skipped = 0;
  const failures = [];

  for (const product of products) {
    if (product.images.length > 0) {
      skipped += 1;
      continue;
    }

    const file = path.join(COVER_DIR, `${product.slug}.png`);
    if (!fs.existsSync(file)) {
      failures.push(`${product.slug} — no generated file`);
      continue;
    }

    try {
      const result = await upload(
        fs.readFileSync(file),
        `jbm-buildcare/products/${product.id}`,
        `${product.slug}-cover`
      );

      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: result.secure_url,
          publicId: result.public_id,
          isPrimary: true,
          position: 0,
        },
      });

      attached += 1;
      console.log(`  ✓ ${product.name}`);
    } catch (err) {
      failures.push(`${product.slug} — ${err?.message ?? err}`);
    }
  }

  console.log(
    `\nattached ${attached} cover(s), skipped ${skipped} product(s) that already had a photo`
  );
  if (failures.length) {
    console.log("failures:");
    for (const f of failures) console.log(`  ${f}`);
  }

  const stillBare = await prisma.product.count({
    where: { deletedAt: null, images: { none: {} } },
  });
  console.log(
    stillBare
      ? `${stillBare} product(s) still have no image`
      : "every live product now has an image"
  );
};

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
