-- create partial unique index
CREATE UNIQUE INDEX "ProductImage_productId_displayOrder_active_key"
ON "ProductImage" ("productId", "displayOrder")
WHERE "deletedAt" IS NULL;