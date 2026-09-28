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

  async getDeletedProductImages(cutOfDate: Date) {
    return await this.prisma.productImage.findMany({
      where: {
        deletedAt: {
          not: null,
          lt: cutOfDate,
        },
      },
      select: {
        storageKey: true,
      },
    });
  }
}
