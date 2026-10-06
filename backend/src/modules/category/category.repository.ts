import { PrismaClient } from "../../generated/prisma/client";
import { CategoryCursorType, CategoryProductCursorType } from "./category.type";

export class CategoryRepository {
  constructor(private prisma: PrismaClient) {}

  async createCategory(name: string, createdBy: string, parentId: string) {
    return this.prisma.category.create({
      data: {
        name,
        parentId,
        createdBy,
      },
      select: {
        id: true,
        name: true,
      },
    });
  }

  async updateCategory(
    id: string,
    name: string,
    updatedBy: string,
    parentId: string,
  ) {
    return this.prisma.category.update({
      data: {
        name: name,
        parentId: parentId,
        updatedBy,
      },
      where: {
        id: id,
        parentId: {
          not: null,
        },
      },
      select: {
        id: true,
      },
    });
  }

  async deleteCategory(id: string) {
    return this.prisma.$transaction(async (tx) => {
      const time = new Date();
      await tx.category.update({
        data: {
          deletedAt: time,
        },
        where: {
          id: id,
        },
      });

      await tx.categoryItem.updateMany({
        data: {
          deletedAt: time,
        },
        where: {
          categoryId: id,
          deletedAt: null,
        },
      });
    });
  }

  async getProducts(productId: string[], isAdmin: boolean = false) {
    return this.prisma.product.findMany({
      where: {
        ...(!isAdmin && { status: "ACTIVE" }),
        deletedAt: null,
        id: {
          in: productId,
        },
      },
    });
  }

  async addProductsToCategory(
    id: string,
    productIds: string[],
    createdBy: string,
  ) {
    return this.prisma.categoryItem.createMany({
      data: productIds.map((productId) => ({
        productId,
        categoryId: id,
        createdBy,
      })),
    });
  }

  async removeProductsFromCategory(categoryId: string, productIds: string[]) {
    return this.prisma.categoryItem.updateMany({
      data: {
        deletedAt: new Date(),
      },
      where: {
        categoryId,
        productId: {
          in: productIds,
        },
      },
    });
  }

  async getCategoryProducts(
    id: string,
    sortBy: "title" | "price" | "createdAt",
    sortOrder: "asc" | "desc",
    limit: number,
    cursor: CategoryProductCursorType | null,
    productTitle?: string,
    isAdmin: boolean = false,
  ) {
    return this.prisma.categoryItem.findMany({
      where: {
        categoryId: id,
        deletedAt: null,

        product: {
          deletedAt: null,
          ...(!isAdmin && { status: "ACTIVE" }),

          ...(productTitle && {
            title: {
              contains: productTitle,
            },
          }),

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
                      id: {
                        lt: cursor.id,
                      },
                    },
                  ],
                }
              : sortBy === "price" && {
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
                })),
        },

        ...(cursor !== null &&
          sortBy === "createdAt" && {
            OR: [
              {
                createdAt: {
                  [sortOrder === "asc" ? "gt" : "lt"]: cursor.createdAt,
                },
              },
              {
                createdAt: cursor.createdAt,
                productId: {
                  lt: cursor.id,
                },
              },
            ],
          }),
      },

      orderBy:
        sortBy === "title"
          ? [{ product: { title: sortOrder } }, { productId: "desc" }]
          : sortBy === "price"
            ? [{ product: { price: sortOrder } }, { productId: "desc" }]
            : [{ createdAt: sortOrder }, { productId: "desc" }],

      take: limit,

      select: {
        createdAt: true,
        product: {
          select: {
            ...(isAdmin && { status: true }),
            id: true,
            openGraphImageKey: true,
            title: true,
            description: true,
            price: true,
          },
        },
      },
    });
  }

  async categoryExist(id: string) {
    return this.prisma.category.findUnique({
      where: {
        id: id,
        deletedAt: null,
      },
    });
  }

  async deleteCategoryAlongWithProducts(categoryId: string) {
    return this.prisma.$transaction(async (tx) => {
      const time = new Date();
      await tx.product.updateMany({
        data: { deletedAt: time },
        where: {
          deletedAt: null,
          categories: {
            some: { categoryId, deletedAt: null },
            none: { categoryId: { not: categoryId }, deletedAt: null },
          },
        },
      });

      await tx.categoryItem.updateMany({
        data: {
          deletedAt: time,
        },
        where: {
          categoryId: categoryId,
          deletedAt: null,
        },
      });

      await tx.category.update({
        data: {
          deletedAt: time,
        },
        where: {
          id: categoryId,
          deletedAt: null,
        },
      });
    });
  }

  async getRootCategory() {
    return this.prisma.category.findMany({
      where: {
        deletedAt: null,
        parentId: null,
      },
      select: {
        id: true,
        name: true,
      },
    });
  }

  async getCategories(
    limit: number,
    sortBy: "name" | "createdAt",
    sortOrder: "asc" | "desc",
    cursor: CategoryCursorType | null,
    SearchedCategoryName?: string,
    categoryId?: string,
  ) {
    return this.prisma.category.findMany({
      where: {
        ...(categoryId && { parentId: categoryId }),

        deletedAt: null,

        ...(SearchedCategoryName && {
          name: {
            contains: SearchedCategoryName,
          },
        }),

        ...(cursor == null
          ? undefined
          : sortBy == "name"
            ? {
                OR: [
                  {
                    name: {
                      [sortOrder == "asc" ? "gt" : "lt"]: cursor.name,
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
            : {
                OR: [
                  {
                    createdAt: {
                      [sortOrder == "asc" ? "gt" : "lt"]: cursor.createdAt,
                    },
                  },
                  {
                    createdAt: cursor.createdAt,
                    id: {
                      lt: cursor.id,
                    },
                  },
                ],
              }),
      },
      orderBy:
        sortBy === "name"
          ? [{ name: sortOrder }, { id: "desc" }]
          : [{ createdAt: sortOrder }, { id: "desc" }],

      select: {
        id: true,
        name: true,
        createdAt: true,
      },
      take: limit,
    });
  }
}
