import { Prisma, PrismaClient } from "../../generated/prisma/client";
import { ApiError } from "../../utils/apiError";
import {
  ProductBasicData,
  ProductCategoriesRelationData,
  ProductDeliveryInfoData,
  ProductDetailData,
  ProductHighlightData,
  ProductImageData,
  ProductOptionData,
  ProductQueryCursorType,
  ProductSortByEnum,
} from "./product.types";

export class ProductRepository {
  constructor(private prisma: PrismaClient) {}

  async getProducts(
    sortBy: ProductSortByEnum,
    sortOrder: "asc" | "desc",
    limit: number,
    cursor: ProductQueryCursorType | null,
    productTitle?: string,
    startPrice?: number,
    endPrice?: number,
    rating?: number,
    isAdmin: boolean = false,
  ) {
    return this.prisma.product.findMany({
      where: {
        deletedAt: null,
        ...(!isAdmin && { status: "ACTIVE" }),
        ...(productTitle && { title: { contains: productTitle } }),
        ...(rating !== undefined && { ratingAvg: { gte: rating } }),

        price: {
          ...(startPrice !== undefined && { gte: startPrice }),
          ...(endPrice !== undefined && { lte: endPrice }),
        },

        ...(cursor !== null &&
          (sortBy === ProductSortByEnum.TITLE
            ? {
                OR: [
                  {
                    title: {
                      [sortOrder === "asc" ? "gt" : "lt"]: cursor.title,
                    },
                  },
                  {
                    title: cursor.title,
                    id: {
                      lt: cursor.id,
                    },
                  },
                ],
              }
            : sortBy === ProductSortByEnum.PRICE
              ? {
                  OR: [
                    {
                      price: {
                        [sortOrder === "asc" ? "gt" : "lt"]: cursor.price,
                      },
                    },
                    {
                      price: cursor.price,
                      id: {
                        lt: cursor.id,
                      },
                    },
                  ],
                }
              : sortBy === ProductSortByEnum.LIKE
                ? {
                    OR: [
                      {
                        likeCount: {
                          [sortOrder === "asc" ? "gt" : "lt"]: cursor.likeCount,
                        },
                      },
                      { likeCount: cursor.likeCount, id: { lt: cursor.id } },
                    ],
                  }
                : sortBy === ProductSortByEnum.RATING
                  ? {
                      OR: [
                        {
                          ratingAvg: {
                            [sortOrder === "asc" ? "gt" : "lt"]:
                              cursor.ratingAvg,
                          },
                        },
                        { ratingAvg: cursor.ratingAvg, id: { lt: cursor.id } },
                      ],
                    }
                  : sortBy === ProductSortByEnum.SOLD
                    ? {
                        OR: [
                          {
                            soldCount: {
                              [sortOrder === "asc" ? "gt" : "lt"]:
                                cursor.soldCount,
                            },
                          },
                          {
                            soldCount: cursor.soldCount,
                            id: { lt: cursor.id },
                          },
                        ],
                      }
                    : {
                        OR: [
                          {
                            createdAt: {
                              [sortOrder === "asc" ? "gt" : "lt"]:
                                cursor.createdAt,
                            },
                          },
                          {
                            createdAt: cursor.createdAt,
                            id: {
                              lt: cursor.id,
                            },
                          },
                        ],
                      })),
      },
      orderBy: [
        sortBy === ProductSortByEnum.TITLE
          ? { title: sortOrder }
          : sortBy === ProductSortByEnum.PRICE
            ? { price: sortOrder }
            : sortBy === ProductSortByEnum.LIKE
              ? { likeCount: sortOrder }
              : sortBy === ProductSortByEnum.RATING
                ? { ratingAvg: sortOrder }
                : sortBy === ProductSortByEnum.SOLD
                  ? { soldCount: sortOrder }
                  : { createdAt: sortOrder },
        { id: "desc" },
      ],
      take: limit,
      select: {
        ...(isAdmin && { status: true }),
        id: true,
        title: true,
        price: true,
        description: true,
        openGraphImageKey: true,
        createdAt: true,
        likeCount: true,
        soldCount: true,
        ratingCount: true,
        ratingAvg: true,
        discount: {
          select: {
            type: true,
            value: true,
          },
        },
      },
    });
  }

  async getProductById(productId: string, isAdmin: boolean = false) {
    return this.prisma.product.findUnique({
      where: {
        id: productId,
        deletedAt: null,
        ...(!isAdmin && { status: "ACTIVE" }),
      },
      include: {
        discount: {
          where: {
            OR: [
              {
                endDate: {
                  gt: new Date(),
                },
              },
              {
                endDate: null,
              },
            ],
          },
          select: {
            name: true,
            type: true,
            value: true,
            id: true,
          },
        },
        images: {
          where: {
            deletedAt: null,
          },
          orderBy: {
            displayOrder: "asc",
          },
        },
        highlights: {
          orderBy: {
            displayOrder: "asc",
          },
        },
        details: {
          orderBy: {
            displayOrder: "asc",
          },
        },
        deliveryInfo: true,
        options: {
          orderBy: {
            displayOrder: "asc",
          },
          include: {
            values: {
              orderBy: {
                displayOrder: "asc",
              },
            },
          },
        },
        categories: {
          where: {
            deletedAt: null,
          },
          select: {
            category: {
              select: {
                id: true,
                name: true,
                discount: {
                  where: {
                    OR: [
                      {
                        endDate: {
                          gt: new Date(),
                        },
                      },
                      {
                        endDate: null,
                      },
                    ],
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  async createProduct(product: ProductBasicData, createdBy: string) {
    return this.prisma.product.create({
      data: {
        status: product.status,
        title: product.title,
        description: product.description,
        price: product.price,
        openGraphImageKey: product.openGraphImageKey,
        createdBy,
      },
      select: {
        id: true,
      },
    });
  }

  async updateProduct(productId: string, product: ProductBasicData) {
    return this.prisma.product.update({
      data: {
        openGraphImageKey: product.openGraphImageKey,
        title: product.title,
        description: product.description,
        price: product.price,
        status: product.status,
      },
      where: {
        id: productId,
      },
    });
  }

  async deleteProduct(productId: string) {
    return this.prisma.product.update({
      data: {
        deletedAt: new Date(),
      },
      where: {
        id: productId,
      },
    });
  }

  async createImages(productId: string, data: ProductImageData) {
    return this.prisma.productImage.createMany({
      data: data.images.map((i) => ({
        storageKey: i.storageKey,
        displayOrder: i.displayOrder,
        productId: productId,
      })),
    });
  }

  async updateImages(productId: string, data: ProductImageData) {
    return this.prisma.$transaction(async (tx) => {
      await tx.productImage.updateMany({
        data: {
          deletedAt: new Date(),
        },
        where: {
          productId: productId,
        },
      });

      return await tx.productImage.createMany({
        data: data.images.map((i) => ({
          productId: productId,
          storageKey: i.storageKey,
          displayOrder: i.displayOrder,
        })),
      });
    });
  }

  async deleteImages(productId: string) {
    return this.prisma.productImage.updateMany({
      data: {
        deletedAt: new Date(),
      },
      where: {
        productId: productId,
      },
    });
  }

  async productExist(productId: string, isAdmin: boolean = false) {
    return this.prisma.product.findFirst({
      where: {
        id: productId,
        deletedAt: null,
        ...(!isAdmin && { status: "ACTIVE" }),
      },
      select: {
        id: true,
      },
    });
  }

  async createHighlights(productId: string, data: ProductHighlightData) {
    return this.prisma.productHighlight.createMany({
      data: data.highlights.map((h) => ({
        productId: productId,
        label: h.label,
        value: h.value,
        displayOrder: h.displayOrder,
      })),
    });
  }

  async updateHighlights(productId: string, data: ProductHighlightData) {
    return this.prisma.$transaction(async (tx) => {
      await tx.productHighlight.deleteMany({ where: { productId: productId } });

      return tx.productHighlight.createMany({
        data: data.highlights.map((h) => ({
          productId: productId,
          label: h.label,
          value: h.value,
          displayOrder: h.displayOrder,
        })),
      });
    });
  }

  async deleteHighlights(productId: string) {
    return this.prisma.productHighlight.deleteMany({
      where: { productId: productId },
    });
  }

  async createOptions(productId: string, data: ProductOptionData) {
    return this.prisma.$transaction(async (tx) => {
      const newOptions = await tx.productOption.createManyAndReturn({
        data: data.options.map((o) => ({
          productId: productId,
          label: o.label,
          displayOrder: o.displayOrder,
        })),
      });

      const idToDisplayOrderMap = new Map(
        newOptions.map((o) => [o.displayOrder, o.id]),
      );

      const newValues = data.options.flatMap((o) =>
        o.values.map((v) => {
          const optionId = idToDisplayOrderMap.get(o.displayOrder);
          if (!optionId)
            throw new ApiError(
              "MAPPING_ERROR",
              "Mapping Error on options and their values",
              400,
            );

          return {
            text: v.text,
            priceDelta: v.priceDelta,
            displayOrder: v.displayOrder,
            productOptionId: optionId,
          };
        }),
      );

      await tx.productOptionValue.createMany({
        data: newValues,
      });

      return newOptions;
    });
  }

  async updateOptions(productId: string, data: ProductOptionData) {
    return this.prisma.$transaction(async (tx) => {
      const options = await tx.productOption.findMany({
        where: { productId: productId },
      });
      const optionIds = options.map((o) => o.id);

      await tx.productOptionValue.deleteMany({
        where: { productOptionId: { in: optionIds } },
      });
      await tx.productOption.deleteMany({ where: { productId: productId } });

      const newOptions = await tx.productOption.createManyAndReturn({
        data: data.options.map((o) => ({
          productId: productId,
          label: o.label,
          displayOrder: o.displayOrder,
        })),
      });

      const idToDisplayOrderMap = new Map(
        newOptions.map((o) => [o.displayOrder, o.id]),
      );

      const newValues = data.options.flatMap((o) =>
        o.values.map((v) => {
          const optionId = idToDisplayOrderMap.get(o.displayOrder);
          if (!optionId)
            throw new ApiError(
              "MAPPING_ERROR",
              "Mapping Error on options and their values",
              400,
            );

          return {
            text: v.text,
            priceDelta: v.priceDelta,
            displayOrder: v.displayOrder,
            productOptionId: optionId,
          };
        }),
      );

      await tx.productOptionValue.createMany({
        data: newValues,
      });

      return newOptions;
    });
  }

  async deleteOptions(productId: string) {
    return this.prisma.$transaction(async (tx) => {
      const options = await tx.productOption.findMany({
        where: { productId: productId },
      });
      const optionIds = options.map((o) => o.id);

      await tx.productOptionValue.deleteMany({
        where: { productOptionId: { in: optionIds } },
      });
      await tx.productOption.deleteMany({ where: { productId: productId } });
    });
  }

  async createDetails(productId: string, data: ProductDetailData) {
    return this.prisma.productDetail.createMany({
      data: data.details.map((d) => ({
        text: d.text,
        productId: productId,
        displayOrder: d.displayOrder,
      })),
    });
  }

  async updateDetails(productId: string, data: ProductDetailData) {
    return this.prisma.$transaction(async (tx) => {
      await tx.productDetail.deleteMany({ where: { productId: productId } });

      return await tx.productDetail.createMany({
        data: data.details.map((d) => ({
          text: d.text,
          productId: productId,
          displayOrder: d.displayOrder,
        })),
      });
    });
  }

  async deleteDetails(productId: string) {
    return this.prisma.productDetail.deleteMany({
      where: { productId: productId },
    });
  }

  async createDeliveryInfo(productId: string, data: ProductDeliveryInfoData) {
    return this.prisma.productDeliveryInfo.create({
      data: {
        productId: productId,
        title: data.title,
        description: data.description,
      },
    });
  }

  async updateDeliveryInfo(productId: string, data: ProductDeliveryInfoData) {
    return this.prisma.productDeliveryInfo.update({
      data: {
        title: data.title,
        description: data.description,
      },
      where: { productId: productId },
    });
  }

  async deleteDeliveryInfo(productId: string) {
    return this.prisma.productDeliveryInfo.deleteMany({
      where: { productId: productId },
    });
  }

  async categoriesExist(categoriesId: string[]) {
    return this.prisma.category.findMany({
      where: {
        id: {
          in: categoriesId,
        },
        deletedAt: null,
      },
      select: {
        id: true,
      },
    });
  }

  async addCategories(
    productId: string,
    data: ProductCategoriesRelationData,
    createdBy: string,
  ) {
    return this.prisma.categoryItem.createMany({
      data: data.categoryIds.map((c) => ({
        categoryId: c,
        productId: productId,
        createdBy,
      })),
    });
  }

  async updateCategories(
    productId: string,
    data: ProductCategoriesRelationData,
    createdBy: string,
  ) {
    return this.prisma.$transaction(async (tx) => {
      await tx.categoryItem.updateMany({
        data: { deletedAt: new Date() },
        where: {
          productId,
        },
      });

      return tx.categoryItem.createMany({
        data: data.categoryIds.map((categoryId) => ({
          categoryId,
          productId,
          createdBy,
        })),
      });
    });
  }

  async deleteCategories(productId: string) {
    return this.prisma.categoryItem.updateMany({
      data: { deletedAt: new Date() },
      where: { productId: productId },
    });
  }

  async addDiscount(productId: string, discountId: string) {
    return this.prisma.product.updateManyAndReturn({
      where: {
        id: productId,
        deletedAt: null,
        OR: [
          { discountId: null },
          { discountId: discountId },
          {
            discount: {
              endDate: {
                lt: new Date(),
              },
            },
          },
        ],
      },
      data: {
        discountId: discountId,
      },
      select: {
        id: true,
      },
    });
  }

  async updateDiscount(productId: string, discountId: string) {
    return this.prisma.product.updateManyAndReturn({
      where: {
        id: productId,
        deletedAt: null,
        OR: [
          { discountId: null },
          { discountId: discountId },
          {
            discount: {
              endDate: {
                lt: new Date(),
              },
            },
          },
        ],
      },
      data: {
        discountId: discountId,
      },
      select: {
        id: true,
      },
    });
  }

  async removeDiscount(productId: string) {
    return this.prisma.product.updateManyAndReturn({
      where: {
        id: productId,
        deletedAt: null,
        discountId: { not: null },
      },
      data: {
        discountId: null,
      },
      select: {
        id: true,
      },
    });
  }

  async getDiscountById(id: string) {
    return this.prisma.discount.findUnique({
      where: {
        id: id,
      },
      select: {
        id: true,
      },
    });
  }

  
}
