import { PrismaClient, ProductStatus, UnitType, Role } from "@prisma/client";

const prisma = new PrismaClient();

const slugify = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const categories = [
  {
    name: "Bonding Agents",
    description: "Adhesive bonding agents for plaster and masonry work.",
  },
  {
    name: "Ready-Mix Plaster",
    description: "Pre-mixed plaster compounds ready for application.",
  },
  {
    name: "Wall Putty & Primer",
    description: "Wall finishing putty and primer coatings.",
  },
];

const products = [
  {
    name: "Vivalite Gypsobond",
    description:
      "High-strength plaster bonding agent for smooth, long-lasting wall adhesion. Placeholder listing — final specs pending client data.",
    category: "Bonding Agents",
    variants: [
      { unit: UnitType.KG, value: 5, sku: "VIVALITE-GYPSOBOND-5KG", price: 450, stock: 100 },
      { unit: UnitType.KG, value: 20, sku: "VIVALITE-GYPSOBOND-20KG", price: 1600, stock: 50 },
    ],
  },
  {
    name: "Dolphin Ready Mix",
    description:
      "Ready-to-use plaster mix for fast, consistent wall finishing. Placeholder listing — final specs pending client data.",
    category: "Ready-Mix Plaster",
    variants: [
      { unit: UnitType.KG, value: 40, sku: "DOLPHIN-READYMIX-40KG", price: 550, stock: 80 },
    ],
  },
  {
    name: "Asipex Wall Putty",
    description:
      "White cement-based wall putty for a smooth, paint-ready surface. Placeholder listing — final specs pending client data.",
    category: "Wall Putty & Primer",
    variants: [
      { unit: UnitType.KG, value: 1, sku: "ASIPEX-PUTTY-1KG", price: 120, stock: 200 },
      { unit: UnitType.KG, value: 5, sku: "ASIPEX-PUTTY-5KG", price: 550, stock: 100 },
    ],
  },
];

async function main() {
  const admin = await prisma.user.findFirst({ where: { role: Role.ADMIN } });

  if (!admin) {
    console.log(
      "No ADMIN user found — skipping product seed. Register an account, verify it, then promote it to ADMIN and re-run this seed."
    );
    return;
  }

  const categoryIdByName: Record<string, string> = {};

  for (const c of categories) {
    const slug = slugify(c.name);
    const category = await prisma.category.upsert({
      where: { slug },
      update: {},
      create: { name: c.name, slug, description: c.description },
    });
    categoryIdByName[c.name] = category.id;
    console.log(`Category ready: ${c.name}`);
  }

  for (const p of products) {
    const slug = slugify(p.name);
    const existing = await prisma.product.findUnique({ where: { slug } });

    if (existing) {
      console.log(`Skipping "${p.name}" — already exists.`);
      continue;
    }

    await prisma.product.create({
      data: {
        name: p.name,
        slug,
        description: p.description,
        status: ProductStatus.ACTIVE,
        categoryId: categoryIdByName[p.category],
        createdById: admin.id,
        variants: { create: p.variants },
      },
    });

    console.log(`Created product: ${p.name}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
