-- CreateIndex
CREATE INDEX "CategoryItem_categoryId_createdAt_productId_idx" ON "CategoryItem"("categoryId", "createdAt", "productId");
