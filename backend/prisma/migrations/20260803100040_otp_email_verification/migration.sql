/*
  Warnings:

  - You are about to drop the column `token` on the `email_verifications` table. All the data in the column will be lost.
  - Added the required column `codeHash` to the `email_verifications` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "email_verifications_token_key";

-- AlterTable
ALTER TABLE "email_verifications" DROP COLUMN "token",
ADD COLUMN     "attempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "codeHash" TEXT NOT NULL,
ADD COLUMN     "consumedAt" TIMESTAMP(3);
