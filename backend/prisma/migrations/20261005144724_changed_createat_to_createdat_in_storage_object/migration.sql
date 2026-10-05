/*
  Warnings:

  - You are about to drop the column `createAt` on the `StorageObject` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "StorageObject" DROP COLUMN "createAt",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
