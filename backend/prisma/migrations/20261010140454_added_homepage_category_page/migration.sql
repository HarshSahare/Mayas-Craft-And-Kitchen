-- CreateEnum
CREATE TYPE "PARENT" AS ENUM ('KITCHEN', 'CRAFT');

-- CreateTable
CREATE TABLE "HomepageCategory" (
    "id" UUID NOT NULL,
    "categoryId" UUID NOT NULL,
    "parent" "PARENT" NOT NULL,
    "displayOrder" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HomepageCategory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "HomepageCategory_categoryId_key" ON "HomepageCategory"("categoryId");

-- CreateIndex
CREATE UNIQUE INDEX "HomepageCategory_parent_displayOrder_key" ON "HomepageCategory"("parent", "displayOrder");

-- AddForeignKey
ALTER TABLE "HomepageCategory" ADD CONSTRAINT "HomepageCategory_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
