-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "UnitType" ADD VALUE 'CUBIC_METRE';
ALTER TYPE "UnitType" ADD VALUE 'BAG';

-- AlterTable
ALTER TABLE "product_variants" ADD COLUMN     "grade" TEXT,
ADD COLUMN     "priceMax" DECIMAL(10,2);

-- AlterTable
ALTER TABLE "products" ADD COLUMN     "enquiryOnly" BOOLEAN NOT NULL DEFAULT false;
