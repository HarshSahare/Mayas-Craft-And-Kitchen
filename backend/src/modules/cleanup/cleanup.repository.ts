import { PrismaClient } from "../../generated/prisma/client";

export class CleanupRepository {
  constructor(private prisma: PrismaClient) {}

  async deleteProductImages(storageKeys: string[]) {
    return await this.prisma.productImage.deleteMany({
      where: {
        storageKey: {
          in: storageKeys,
        },
      },
    });
  }

  async getDeletedProductImages(cutOffDate: Date) {
    return await this.prisma.productImage.findMany({
      where: {
        deletedAt: {
          not: null,
          lt: cutOffDate,
        },
      },
      select: {
        storageKey: true,
      },
    });
  }

  async getUnusedProductImage(cutOffDate: Date) {
    return this.prisma.$queryRaw<{ storageKey: string }[]>`
      SELECT
        so."storageKey"
      FROM "StorageObject" so
      WHERE so."createdAt" < ${cutOffDate}

        AND NOT EXISTS (
          SELECT 1
          FROM "ProductImage" pi
          WHERE pi."storageKey" = so."storageKey"
            AND pi."deletedAt" IS NULL
        )

        AND NOT EXISTS (
          SELECT 1
          FROM "Product" p
          WHERE p."openGraphImageKey" = so."storageKey"
            AND p."deletedAt" IS NULL
        )
    `;
  }

  async deleteUnusedProductImage(storageKeys: string[]) {
    return this.prisma.storageObject.deleteMany({
      where: {
        storageKey: {
          in: storageKeys,
        },
      },
    });
  }
}
