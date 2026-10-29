import {
  Prisma,
  PrismaClient,
  ProductStatus,
} from "../../generated/prisma/client";
import { ApiError } from "../../utils/apiError";
import {
  ProductBasicData,
  ProductCategoriesRelationData,
  ProductDeliveryInfoData,
  ProductDetailData,
  ProductHighlightData,
  ProductImageData,
  ProductListRow,
  ProductOptionData,
  ProductQueryCursorType,
  ProductSortByEnum,
} from "./product.types";

export class ProductRepository {
  constructor(private prisma: PrismaClient) {}

  async getProducts(
    status: ProductStatus,
    sortBy: ProductSortByEnum,
    sortOrder: "asc" | "desc",
    limit: number,
    cursor: ProductQueryCursorType | null,
    productTitle?: string,
    startPrice?: number,
    endPrice?: number,
    rating?: number,
    isAdmin: boolean = false,
  ): Promise<ProductListRow[]> {
    const dir = sortOrder === "asc" ? Prisma.sql`ASC` : Prisma.sql`DESC`;
    const cmp = sortOrder === "asc" ? Prisma.sql`>` : Prisma.sql`<`;

    const sort = (() => {
      switch (sortBy) {
        case ProductSortByEnum.TITLE:
          return { col: Prisma.sql`"title"`, value: cursor?.title };
        case ProductSortByEnum.PRICE:
          return { col: Prisma.sql`"newPrice"`, value: cursor?.price };
        case ProductSortByEnum.LIKE:
          return { col: Prisma.sql`"likeCount"`, value: cursor?.likeCount };
        case ProductSortByEnum.RATING:
          return { col: Prisma.sql`"ratingAvg"`, value: cursor?.ratingAvg };
        case ProductSortByEnum.SOLD:
          return { col: Prisma.sql`"soldCount"`, value: cursor?.soldCount };
        default:
          return { col: Prisma.sql`"createdAt"`, value: cursor?.createdAt };
      }
    })();

    const conditions: Prisma.Sql[] = [Prisma.sql`"deletedAt" IS NULL`];
    if (!isAdmin) {
      conditions.push(Prisma.sql`"status" = 'ACTIVE'`);
    } else if (status) {
      conditions.push(Prisma.sql`"status" = ${status}`);
    }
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

    // price after applying one discount row `d` to product `p`
    const discounted = Prisma.sql`(
    CASE WHEN d."type" = 'FIXED'
      THEN GREATEST(0, p."price" - d."value")
      ELSE GREATEST(0, p."price" - ROUND((d."value"::numeric / 100) * p."price"))
    END
  )`;
    const isActive = Prisma.sql`
    d."startDate" <= now() AND (d."endDate" IS NULL OR d."endDate" > now())
  `;

    return this.prisma.$queryRaw<ProductListRow[]>(Prisma.sql`
    WITH priced AS (
      SELECT
        p.*,
        COALESCE(pd.new_price, cd.new_price, p."price")::int AS "newPrice"
      FROM "Product" p
      -- 1) the product's own discount wins
      LEFT JOIN LATERAL (
        SELECT ${discounted} AS new_price
        FROM "Discount" d
        WHERE d."id" = p."discountId" AND ${isActive}
      ) pd ON true
      -- 2) otherwise the best category discount (lowest resulting price)
      LEFT JOIN LATERAL (
        SELECT MIN(${discounted}) AS new_price
        FROM "CategoryItem" ci
        JOIN "Category" c ON c."id" = ci."categoryId" AND c."deletedAt" IS NULL
        JOIN "Discount" d ON d."id" = c."discountId"
        WHERE ci."productId" = p."id"
          AND ci."deletedAt" IS NULL
          AND pd.new_price IS NULL
          AND ${isActive}
      ) cd ON true
    )
    SELECT
      "id", "title", "description", "price", "newPrice",
      "openGraphImageKey", "createdAt",
      "likeCount", "soldCount", "ratingCount", "ratingAvg"
      ${isAdmin ? Prisma.sql`, "status"` : Prisma.empty}
    FROM priced
    WHERE ${Prisma.join(conditions, " AND ")}
    ORDER BY ${sort.col} ${dir}, "id" DESC
    LIMIT ${limit}
  `);
  }

  async getProductById(productId: string, isAdmin: boolean = false) {
    const now = new Date();

    const activeDiscountWhere = {
      startDate: { lte: now },
      OR: [{ endDate: null }, { endDate: { gt: now } }],
    };

    const discountSelect = {
      id: true,
      name: true,
      type: true,
      value: true,
    } as const;

    return this.prisma.product.findUnique({
      where: {
        id: productId,
        deletedAt: null,
        ...(!isAdmin && { status: "ACTIVE" }),
      },
      include: {
        discount: { where: activeDiscountWhere, select: discountSelect },
        images: {
          where: { deletedAt: null },
          orderBy: { displayOrder: "asc" },
        },
        highlights: { orderBy: { displayOrder: "asc" } },
        details: { orderBy: { displayOrder: "asc" } },
        deliveryInfo: true,
        options: {
          orderBy: { displayOrder: "asc" },
          include: { values: { orderBy: { displayOrder: "asc" } } },
        },
        categories: {
          where: { deletedAt: null, category: { deletedAt: null } },
          select: {
            category: {
              select: {
                id: true,
                name: true,
                discount: {
                  where: activeDiscountWhere,
                  select: discountSelect,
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
