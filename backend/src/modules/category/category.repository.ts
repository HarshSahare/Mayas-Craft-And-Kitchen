import { Prisma, PrismaClient } from "../../generated/prisma/client";
import { ApiError } from "../../utils/apiError";
import { HomepageParentType } from "../homeCategory/homeCategory.types";
import { ProductSortByEnum } from "../product/product.types";
import {
  CategoryCursorType,
  CategoryProductCursorType,
  CategoryProductRow,
} from "./category.type";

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

      await tx.homepageCategory.deleteMany({
        where: {
          categoryId: id,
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
    sortBy: ProductSortByEnum,
    sortOrder: "asc" | "desc",
    limit: number,
    cursor: CategoryProductCursorType | null,
    productTitle?: string,
    startPrice?: number,
    endPrice?: number,
    rating?: number,
    isAdmin: boolean = false,
  ): Promise<CategoryProductRow[]> {
    const dir = sortOrder === "asc" ? Prisma.sql`ASC` : Prisma.sql`DESC`;
    const cmp = sortOrder === "asc" ? Prisma.sql`>` : Prisma.sql`<`;

    const sort = (() => {
      switch (sortBy) {
        case ProductSortByEnum.TITLE:
          return {
            col: Prisma.sql`"title"`,
            value: Prisma.sql`${cursor?.title}`,
          };
        case ProductSortByEnum.PRICE:
          return {
            col: Prisma.sql`"newPrice"`,
            value: Prisma.sql`${cursor?.price}`,
          };
        case ProductSortByEnum.LIKE:
          return {
            col: Prisma.sql`"likeCount"`,
            value: Prisma.sql`${cursor?.likeCount}`,
          };
        case ProductSortByEnum.RATING:
          return {
            col: Prisma.sql`"ratingAvg"`,
            value: Prisma.sql`${cursor?.ratingAvg}`,
          };
        case ProductSortByEnum.SOLD:
          return {
            col: Prisma.sql`"soldCount"`,
            value: Prisma.sql`${cursor?.soldCount}`,
          };
        default:
          return {
            col: Prisma.sql`"addedAt"`,
            value: Prisma.sql`${cursor?.createdAt}::timestamp`,
          };
      }
    })();

    const conditions: Prisma.Sql[] = [Prisma.sql`TRUE`];
    if (!isAdmin) conditions.push(Prisma.sql`"status" = 'ACTIVE'`);
    if (productTitle)
      conditions.push(
        Prisma.sql`position(${productTitle}::text in "title") > 0`,
      );
    if (rating !== undefined)
      conditions.push(Prisma.sql`"ratingAvg" >= ${rating}`);
    if (startPrice !== undefined)
      conditions.push(Prisma.sql`"newPrice" >= ${startPrice}`);
    if (endPrice !== undefined)
      conditions.push(Prisma.sql`"newPrice" <= ${endPrice}`);
    if (cursor !== null) {
      conditions.push(Prisma.sql`(
      ${sort.col} ${cmp} ${sort.value}
      OR (${sort.col} = ${sort.value} AND "id" < ${cursor.id}::uuid)
    )`);
    }

    const discounted = Prisma.sql`(
    CASE WHEN d."type" = 'FIXED'
      THEN GREATEST(0, p."price" - d."value")
      ELSE GREATEST(0, p."price" - ROUND((d."value"::numeric / 100) * p."price"))
    END
  )`;
    const isActive = Prisma.sql`
    d."startDate" <= now() AND (d."endDate" IS NULL OR d."endDate" > now())
  `;

    return this.prisma.$queryRaw<CategoryProductRow[]>(Prisma.sql`
    WITH priced AS (
      SELECT
        p."id", p."title", p."description", p."price", p."openGraphImageKey",
        p."likeCount", p."soldCount", p."ratingCount", p."ratingAvg", p."status",
        ci."createdAt" AS "addedAt",
        COALESCE(pd.new_price, cd.new_price, p."price")::int AS "newPrice"
      FROM "CategoryItem" ci
      JOIN "Product" p ON p."id" = ci."productId" AND p."deletedAt" IS NULL
      LEFT JOIN LATERAL (
        SELECT ${discounted} AS new_price
        FROM "Discount" d
        WHERE d."id" = p."discountId" AND ${isActive}
      ) pd ON true
      LEFT JOIN LATERAL (
        SELECT MIN(${discounted}) AS new_price
        FROM "CategoryItem" ci2
        JOIN "Category" c ON c."id" = ci2."categoryId" AND c."deletedAt" IS NULL
        JOIN "Discount" d ON d."id" = c."discountId"
        WHERE ci2."productId" = p."id"
          AND ci2."deletedAt" IS NULL
          AND pd.new_price IS NULL
          AND ${isActive}
      ) cd ON true
      WHERE ci."categoryId" = ${id}::uuid
        AND ci."deletedAt" IS NULL
    )
    SELECT
      "id", "title", "description", "price", "newPrice", "openGraphImageKey",
      "likeCount", "soldCount", "ratingCount", "ratingAvg",
      "addedAt" AS "createdAt"
      ${isAdmin ? Prisma.sql`, "status"` : Prisma.empty}
    FROM priced
    WHERE ${Prisma.join(conditions, " AND ")}
    ORDER BY ${sort.col} ${dir}, "id" DESC
    LIMIT ${limit}
  `);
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

      await tx.homepageCategory.deleteMany({
        where: {
          categoryId: categoryId,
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

  async getCategoryById(id: string) {
    return this.prisma.category.findUnique({
      where: {
        id: id,
        deletedAt: null,
      },
      select: {
        id: true,
        name: true,
        parent: {
          select: {
            id: true,
            name: true,
          },
        },
        discount: {
          select: {
            id: true,
            name: true,
            type: true,
            value: true,
          },
        },
      },
    });
  }

  async addDiscount(categoryId: string, discountId: string) {
    return this.prisma.category.updateManyAndReturn({
      where: {
        id: categoryId,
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

  async updateDiscount(categoryId: string, discountId: string) {
    return this.prisma.category.updateManyAndReturn({
      where: {
        id: categoryId,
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

  async removeDiscount(categoryId: string) {
    return this.prisma.product.updateManyAndReturn({
      where: {
        id: categoryId,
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

  async addToHomepage(id: string) {
    return this.prisma.$transaction(async (tx) => {
      type RootCategoryRow = {
        id: string;
        name: string;
      };

      const roots = await tx.$queryRaw<RootCategoryRow[]>(Prisma.sql`
      WITH RECURSIVE category_tree AS (
        SELECT
          c."id",
          c."name",
          c."parentId"
        FROM "Category" c
        WHERE c."id" = ${id}::uuid
          AND c."deletedAt" IS NULL

        UNION ALL

        -- Walk upwards through its ancestors.
        SELECT
          parent."id",
          parent."name",
          parent."parentId"
        FROM "Category" parent
        JOIN category_tree child
          ON child."parentId" = parent."id"
        WHERE parent."deletedAt" IS NULL
      )
      SELECT "id", "name"
      FROM category_tree
      WHERE "parentId" IS NULL
      LIMIT 1
    `);

      const root = roots[0];

      if (!root) {
        throw new ApiError(
          "CATEGORY_ROOT_NOT_FOUND",
          "Category or its valid root category was not found",
          404,
        );
      }
      const parentName = root.name.toUpperCase();

      if (parentName !== "KITCHEN" && parentName !== "CRAFT") {
        throw new ApiError(
          "INVALID_CATEGORY_ROOT",
          "Category must belong to the KITCHEN or CRAFT root",
          400,
        );
      }

      const parent: HomepageParentType = parentName;

      const existing = await tx.homepageCategory.findUnique({
        where: { categoryId: id },
        select: { id: true },
      });

      if (existing) {
        throw new ApiError(
          "CATEGORY_ALREADY_ADDED",
          "Category is already on the homepage",
          409,
        );
      }

      const last = await tx.homepageCategory.findFirst({
        where: { parent },
        select: { displayOrder: true },
        orderBy: { displayOrder: "desc" },
      });

      return tx.homepageCategory.create({
        data: {
          categoryId: id,
          parent,
          displayOrder: (last?.displayOrder ?? -1) + 1,
        },
      });
    });
  }

  async removeFromHomepage(id: string) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.homepageCategory.findUnique({
        where: {
          categoryId: id,
        },
        select: {
          id: true,
          parent: true,
          displayOrder: true,
        },
      });

      if (!existing) {
        throw new ApiError(
          "HOMEPAGE_CATEGORY_NOT_FOUND",
          "Category is not assigned to this homepage",
          404,
        );
      }

      const { parent, displayOrder } = existing;

      await tx.homepageCategory.delete({
        where: {
          categoryId: id,
        },
      });

      const laterCategories = await tx.homepageCategory.findMany({
        where: {
          parent,
          displayOrder: {
            gt: displayOrder,
          },
        },
        select: {
          id: true,
          displayOrder: true,
        },
        orderBy: {
          displayOrder: "asc",
        },
      });

      if (laterCategories.length > 0) {
        const maxOrder =
          laterCategories[laterCategories.length - 1]?.displayOrder ?? 0;

        const offset = maxOrder + laterCategories.length + 1;

        await tx.homepageCategory.updateMany({
          where: {
            parent,
            displayOrder: {
              gt: displayOrder,
            },
          },
          data: {
            displayOrder: {
              increment: offset,
            },
          },
        });

        for (const [index, category] of laterCategories.entries()) {
          await tx.homepageCategory.update({
            where: { id: category.id },
            data: {
              displayOrder: existing.displayOrder + index,
            },
          });
        }
      }

      return {
        categoryId: id,
        parent,
      };
    });
  }
}
