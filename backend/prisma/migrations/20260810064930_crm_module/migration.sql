-- CreateEnum
CREATE TYPE "CrmActivityAction" AS ENUM ('CART_REMINDER_SENT', 'REVIEW_REQUEST_SENT');

-- AlterEnum
ALTER TYPE "Permission" ADD VALUE 'MANAGE_CRM';

-- AlterTable
ALTER TABLE "carts" ADD COLUMN     "reminderSentAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "deliveredAt" TIMESTAMP(3),
ADD COLUMN     "reviewRequestSentAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "crm_activity_log" (
    "id" TEXT NOT NULL,
    "action" "CrmActivityAction" NOT NULL,
    "userId" TEXT,
    "userName" TEXT NOT NULL,
    "customerId" TEXT,
    "customerName" TEXT NOT NULL,
    "customerEmail" TEXT NOT NULL,
    "targetId" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "crm_activity_log_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "crm_activity_log_createdAt_idx" ON "crm_activity_log"("createdAt");

-- AddForeignKey
ALTER TABLE "crm_activity_log" ADD CONSTRAINT "crm_activity_log_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crm_activity_log" ADD CONSTRAINT "crm_activity_log_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
