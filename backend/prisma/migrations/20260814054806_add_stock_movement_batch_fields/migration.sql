-- AlterTable
ALTER TABLE "stock_movements" ADD COLUMN     "batchNumber" TEXT,
ADD COLUMN     "expiryDate" TIMESTAMP(3),
ADD COLUMN     "manufacturingDate" TIMESTAMP(3),
ADD COLUMN     "supplierName" TEXT;
