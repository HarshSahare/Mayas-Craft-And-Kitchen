import { Prisma, PrismaClient } from "../../generated/prisma/client";
import { ApiError } from "../../utils/apiError";
import {
  HomepageCategoryDataType,
  HomepageCategoryRow,
  HomepageParentType,
} from "./homeCategory.types";

export class HomepageCategoryRepository {
  constructor(private prisma: PrismaClient) {}

  async getHomepageCategories(
    parent: HomepageParentType,
    productLimit: number,
  ): Promise<HomepageCategoryRow[]> {
    const discounted = Prisma.sql`(
    CASE
      WHEN d."type" = 'FIXED'
        THEN GREATEST(0, p."price" - d."value")
      ELSE
        GREATEST(
          0,
          ROUND(
            p."price"::numeric * (100 - d."value") / 100
          )
        )
    END
  )`;

    const isActive = Prisma.sql`
    (
      d."startDate" IS NULL
      OR d."startDate" <= now()
    )
    AND (
      d."endDate" IS NULL
      OR d."endDate" > now()
    )
  `;

    return this.prisma.$queryRaw<HomepageCategoryRow[]>(
      Prisma.sql`
      SELECT
        hc."displayOrder",
        jsonb_build_object(
          'id', c."id",
          'name', c."name",
          'products', COALESCE(prods.items, '[]'::jsonb)
        ) AS category

      FROM "HomepageCategory" hc

      JOIN "Category" c
        ON c."id" = hc."categoryId"
        AND c."deletedAt" IS NULL

      LEFT JOIN LATERAL (
        SELECT
          jsonb_agg(
            jsonb_build_object(
              'id', p."id",
              'title', p."title",
              'price', p."price",
              'newPrice',
                COALESCE(
                  pd.new_price,
                  cd.new_price,
                  p."price"
                )::int,
              'openGraphImageKey', p."openGraphImageKey",
              'likeCount', p."likeCount",
              'soldCount', p."soldCount",
              'ratingCount', p."ratingCount",
              'ratingAvg', p."ratingAvg"
            )
            ORDER BY p.rn
          ) AS items

        FROM (
          SELECT
            pr.*,
            ROW_NUMBER() OVER (
              ORDER BY ci."createdAt" ASC, pr."id" DESC
            ) AS rn

          FROM "CategoryItem" ci

          JOIN "Product" pr
            ON pr."id" = ci."productId"

          WHERE ci."categoryId" = c."id"
            AND ci."deletedAt" IS NULL
            AND pr."deletedAt" IS NULL
            AND pr."status" = 'ACTIVE'

          ORDER BY ci."createdAt" ASC, pr."id" DESC
          LIMIT ${productLimit}
        ) p

        LEFT JOIN LATERAL (
          SELECT ${discounted} AS new_price
          FROM "Discount" d
          WHERE d."id" = p."discountId"
            AND ${isActive}
        ) pd ON TRUE

        LEFT JOIN LATERAL (
          SELECT MIN(${discounted}) AS new_price

          FROM "CategoryItem" ci2

          JOIN "Category" c2
            ON c2."id" = ci2."categoryId"
            AND c2."deletedAt" IS NULL

          JOIN "Discount" d
            ON d."id" = c2."discountId"

          WHERE ci2."productId" = p."id"
            AND ci2."deletedAt" IS NULL
            AND pd.new_price IS NULL
            AND ${isActive}
        ) cd ON TRUE
      ) prods ON TRUE

      WHERE hc."parent" = ${parent}

      ORDER BY hc."displayOrder" ASC
    `,
    );
  }

  async updateCategory(
    parent: HomepageParentType,
    data: HomepageCategoryDataType[],
  ) {
    return this.prisma.$transaction(async (tx) => {
      await tx.homepageCategory.deleteMany({ where: { parent: parent } });

      const invalidCategories = await tx.category.findMany({
        where: {
          id: {
            in: data.map((d) => d.categoryId),
          },
          deletedAt: null,
        },
      });

      if (invalidCategories.length === 0) {
        throw new ApiError("INVALID_CATEGORY_ID", "Invalid category id", 404);
      }

      await tx.homepageCategory.createMany({
        data: data.map((d) => ({
          parent: parent,
          categoryId: d.categoryId,
          displayOrder: d.displayOrder,
        })),
      });
    });
  }

  async clearHomepage(parent: HomepageParentType) {
    return this.prisma.homepageCategory.deleteMany({
      where: {
        parent: parent,
      },
    });
  }
}
