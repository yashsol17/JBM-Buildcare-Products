-- AlterEnum
ALTER TYPE "Permission" ADD VALUE 'MANAGE_INVENTORY';

-- AlterTable
ALTER TABLE "product_variants" ADD COLUMN     "lowStockThreshold" INTEGER;
