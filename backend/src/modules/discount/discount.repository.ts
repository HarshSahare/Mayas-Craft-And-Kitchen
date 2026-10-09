import { PrismaClient } from "../../generated/prisma/client";
import { ApiError } from "../../utils/apiError";
import {
  DiscountCategoryCursorType,
  DiscountCursorType,
  DiscountProductCursorType,
  DiscountType,
} from "./discount.types";

export class DiscountRepository {
  constructor(private prisma: PrismaClient) {}

  async createDiscount(
    name: string,
    type: DiscountType,
    value: number,
    startDate?: Date,
    endDate?: Date,
  ) {
    return this.prisma.discount.create({
      data: {
        name: name,
        type: type,
        value: value,
        ...(startDate && { startDate: startDate }),
        ...(endDate && { endDate: endDate }),
      },
    });
  }

  async updateDiscount(
    id: string,
    name: string,
    type: DiscountType,
    value: number,
    startDate?: Date,
    endDate?: Date,
  ) {
    return this.prisma.discount.update({
      where: { id: id },
      data: {
        name: name,
        type: type,
        value: value,
        ...(startDate && { startDate: startDate }),
        ...(endDate && { endDate: endDate }),
      },
    });
  }

  async deleteDiscount(id: string) {
    return this.prisma.discount.delete({
      where: { id: id },
    });
  }

  async getDiscountById(id: string) {
    return this.prisma.discount.findUnique({
      where: { id: id },
      select: {
        id: true,
        name: true,
        value: true,
        type: true,
        startDate: true,
        endDate: true,
        createdAt: true,
        products: {
          where: { deletedAt: null },
          select: {
            openGraphImageKey: true,
            id: true,
            title: true,
            description: true,
            price: true,
          },
        },
        categories: {
          where: { deletedAt: null },
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async getDiscounts(
    sortBy: "name" | "value" | "createdAt",
    sortOrder: "asc" | "desc",
    cursor: DiscountCursorType | null,
    limit: number,
    value?: string | number,
  ) {
    return this.prisma.discount.findMany({
      where: {
        ...(value && typeof value === "string"
          ? { name: { contains: value } }
          : typeof value === "number" && { value: { equals: value } }),

        ...(cursor &&
          (sortBy === "name"
            ? {
                OR: [
                  {
                    name: {
                      [sortOrder === "asc" ? "gt" : "lt"]: cursor.name,
                    },
                  },
                  {
                    name: cursor.name,
                    id: {
                      lt: cursor.id,
                    },
                  },
                ],
              }
            : sortBy === "value"
              ? {
                  OR: [
                    {
                      value: {
                        [sortOrder === "asc" ? "gt" : "lt"]: cursor.value,
                      },
                    },
                    {
                      value: cursor.value,
                      id: {
                        lt: cursor.id,
                      },
                    },
                  ],
                }
              : {
                  OR: [
                    {
                      createdAt: {
                        [sortOrder === "asc" ? "gt" : "lt"]: cursor.createdAt,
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
      take: limit,
      select: {
        id: true,
        name: true,
        type: true,
        value: true,
        startDate: true,
        endDate: true,
        createdAt: true,
      },
      orderBy: [
        sortBy === "name"
          ? { name: sortOrder }
          : sortBy === "value"
            ? { value: sortOrder }
            : { createdAt: sortOrder },
        { id: "desc" },
      ],
    });
  }

  async getDiscountProducts(
    discountId: string,
    sortBy: "title" | "createdAt",
    sortOrder: "asc" | "desc",
    cursor: DiscountProductCursorType | null,
    limit: number,
    title?: string,
  ) {
    return this.prisma.discount.findUnique({
      where: { id: discountId },
      select: {
        products: {
          where: {
            ...(title && { title: { contains: title } }),

            ...(cursor !== null &&
              (sortBy === "title"
                ? {
                    OR: [
                      {
                        title: {
                          [sortOrder === "asc" ? "gt" : "lt"]: cursor.title,
                        },
                      },
                      {
                        title: cursor.title,
                        id: { lt: cursor.id },
                      },
                    ],
                  }
                : {
                    OR: [
                      {
                        createdAt: {
                          [sortOrder === "asc" ? "gt" : "lt"]: cursor.createdAt,
                        },
                      },
                      {
                        createdAt: cursor.createdAt,
                        id: { lt: cursor.id },
                      },
                    ],
                  })),

            deletedAt: null,
          },
          select: {
            id: true,
            openGraphImageKey: true,
            title: true,
            description: true,
            ratingAvg: true,
            likeCount: true,
            soldCount: true,
            createdAt: true,
          },
          take: limit,
          orderBy: [
            sortBy === "title"
              ? { title: sortOrder }
              : { createdAt: sortOrder },
            { id: "desc" },
          ],
        },
      },
    });
  }

  async addProductsToDiscount(discountId: string, productIds: string[]) {
    return this.prisma.product.updateManyAndReturn({
      data: {
        discountId: discountId,
      },
      where: {
        id: { in: productIds },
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
      select: {
        id: true,
      },
    });
  }

  async removeProductsFromDiscount(discountId: string, productIds: string[]) {
    return this.prisma.$transaction(async (tx) => {
      const updatedProducts = await tx.product.updateManyAndReturn({
        data: {
          discountId: null,
        },
        where: {
          id: { in: productIds },
          discountId: discountId,
          deletedAt: null,
        },
        select: {
          id: true,
        },
      });

      if (updatedProducts.length !== productIds.length)
        throw new ApiError(
          "INVALID_PRODUCT_IDS",
          "INVALID_PRODUCT_IDS_FOR_DISCOUNT",
          400,
        );
    });
  }

  async getDiscountCategories(
    discountId: string,
    sortBy: "name" | "createdAt",
    sortOrder: "asc" | "desc",
    cursor: DiscountCategoryCursorType | null,
    limit: number,
    name?: string,
  ) {
    return this.prisma.discount.findUnique({
      where: { id: discountId },
      select: {
        categories: {
          select: {
            id: true,
            name: true,
            createdAt: true,
          },
          where: {
            ...(name && { name: { contains: name } }),
            deletedAt: null,

            ...(cursor !== null &&
              (sortBy === "name"
                ? {
                    OR: [
                      {
                        name: {
                          [sortOrder === "asc" ? "gt" : "lt"]: cursor.name,
                        },
                      },
                      {
                        name: cursor.name,
                        id: { lt: cursor.id },
                      },
                    ],
                  }
                : {
                    OR: [
                      {
                        createdAt: {
                          [sortOrder === "asc" ? "gt" : "lt"]: cursor.createdAt,
                        },
                      },
                      {
                        createdAt: cursor.createdAt,
                        id: { lt: cursor.id },
                      },
                    ],
                  })),
          },

          take: limit,
          orderBy: [
            sortBy === "name" ? { name: sortOrder } : { createdAt: sortOrder },
            { id: "desc" },
          ],
        },
      },
    });
  }

  async addCategoriesToDiscount(discountId: string, categoryIds: string[]) {
    return this.prisma.category.updateManyAndReturn({
      where: {
        id: { in: categoryIds },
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

  async removeCategoriesFromDiscount(
    discountId: string,
    categoryIds: string[],
  ) {
    return this.prisma.$transaction(async (tx) => {
      const updatedCategories = (
        await tx.category.updateManyAndReturn({
          data: {
            discountId: null,
          },
          where: {
            deletedAt: null,
            id: { in: categoryIds },
            discountId: discountId,
          },
          select: {
            id: true,
          },
        })
      ).map((category) => category.id);

      if (updatedCategories.length !== categoryIds.length)
        throw new ApiError(
          "INVALID_CATEGORY_IDS",
          "INVALID_CATEGORY_IDS_FOR_DISCOUNT",
          400,
        );
    });
  }

  async discountExists(discountId: string) {
    return this.prisma.discount.findUnique({
      where: { id: discountId },
      select: { id: true },
    });
  }

  async productsExists(productsIds: string[]) {
    return this.prisma.product.findMany({
      where: {
        id: { in: productsIds },
        deletedAt: null,
      },
      select: {
        id: true,
      },
    });
  }

  async categoriesExists(categoriesId: string[]) {
    return this.prisma.category.findMany({
      where: {
        id: { in: categoriesId },
        deletedAt: null,
      },
      select: {
        id: true,
      },
    });
  }
}
