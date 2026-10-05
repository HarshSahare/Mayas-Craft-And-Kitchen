-- DropIndex
DROP INDEX "ProductImage_storageKey_key";

CREATE INDEX "ProductImage_storageKey_active_idx"
ON "ProductImage"("storageKey")
WHERE "deletedAt" IS NULL;
