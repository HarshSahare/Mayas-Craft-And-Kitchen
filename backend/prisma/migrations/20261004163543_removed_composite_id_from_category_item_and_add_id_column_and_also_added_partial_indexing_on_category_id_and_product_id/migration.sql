/*
  Warnings:

  - The primary key for the `CategoryItem` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The required column `id` was added to the `CategoryItem` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.

*/
-- AlterTable
ALTER TABLE "CategoryItem" DROP CONSTRAINT "CategoryItem_pkey",
ADD COLUMN     "id" UUID NOT NULL,
ADD CONSTRAINT "CategoryItem_pkey" PRIMARY KEY ("id");

CREATE UNIQUE INDEX "CategoryItem_active_unique"
ON "CategoryItem" ("categoryId", "productId")
WHERE "deletedAt" IS NULL;
