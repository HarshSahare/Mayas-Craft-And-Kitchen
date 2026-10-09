import {
  GetProductByIdResponseType,
  ProductStatus,
} from "shared/modules/product";
import { Prisma } from "../../generated/prisma/client";
import { env } from "../../config/env";
import { DiscountType } from "../discount/discount.types";

type ProductWithRelations = Prisma.ProductGetPayload<{
  include: {
    images: true;
    highlights: true;
    options: { include: { values: true } };
    details: true;
    deliveryInfo: true;
    categories: {
      select: {
        category: {
          select: {
            id: true;
            name: true;
          };
        };
      };
    };
    discount: {
      select: {
        name: true;
        type: true;
        value: true;
        id: true;
      };
    };
  };
}>;

const productDetailEntityToDto = (
  db_product: ProductWithRelations,
): GetProductByIdResponseType["details"] => {
  return db_product.details.map((d) => ({
    id: d.id,
    text: d.text,
    displayOrder: d.displayOrder,
  }));
};

const productDeliveryInfoEntityToDto = (
  db_product: ProductWithRelations,
): GetProductByIdResponseType["deliveryInfo"] => {
  return db_product.deliveryInfo
    ? {
        id: db_product.deliveryInfo.id,
        title: db_product.deliveryInfo.title,
        description: db_product.deliveryInfo.description,
      }
    : null;
};

const productImageEntityToDto = (
  db_product: ProductWithRelations,
): GetProductByIdResponseType["images"] => {
  return db_product.images.map((i) => ({
    id: i.id,
    storageKey: `${env.MINIO_ENDPOINT}/${env.MINIO_BUCKET}/${i.storageKey}`,
    displayOrder: i.displayOrder,
  }));
};

const productOptionEntityToDto = (
  db_product: ProductWithRelations,
): GetProductByIdResponseType["options"] => {
  return db_product.options.map((o) => ({
    id: o.id,
    label: o.label,
    displayOrder: o.displayOrder,
    values: o.values.map((i) => ({
      id: i.id,
      text: i.text,
      priceDelta: i.priceDelta,
      displayOrder: i.displayOrder,
    })),
  }));
};

const productHighlightEntityToDto = (
  db_product: ProductWithRelations,
): GetProductByIdResponseType["highlights"] => {
  return db_product.highlights.map((h) => ({
    id: h.id,
    displayOrder: h.displayOrder,
    label: h.label,
    value: h.value,
  }));
};

const productCategoriesEntityToDto = (
  data: ProductWithRelations,
): GetProductByIdResponseType["categories"] => {
  const ids = data.categories.flatMap((categoryItem) => [
    { id: categoryItem.category.id, name: categoryItem.category.name },
  ]);
  return ids;
};

const calculateDiscountedPrice = (data: ProductWithRelations) => {
  if (data.discount === null) return undefined;

  const type = data.discount.type as DiscountType;
  const value = data.discount.value;

  if (type === "FIXED") {
    return Math.max(0, data.price - value);
  }

  return Math.max(0, data.price - Math.round((value / 100) * data.price));
};

export const productEntityToDto = (
  db_product: ProductWithRelations,
): GetProductByIdResponseType => {
  const product = {
    id: db_product.id,
    status: db_product.status as ProductStatus,
    openGraphImageKey: db_product.openGraphImageKey,
    title: db_product.title,
    description: db_product.description,
    price: db_product.price,
    newPrice: calculateDiscountedPrice(db_product),
    discountId:
      db_product.discountId !== null ? db_product.discountId : undefined,
    discountName:
      db_product.discount !== null ? db_product.discount.name : undefined,
    likeCount: db_product.likeCount,
    soldCount: db_product.soldCount,
    ratingCount: db_product.ratingCount,
    ratingAvg: db_product.ratingAvg,
    details: productDetailEntityToDto(db_product),
    images: productImageEntityToDto(db_product),
    deliveryInfo: productDeliveryInfoEntityToDto(db_product),
    options: productOptionEntityToDto(db_product),
    highlights: productHighlightEntityToDto(db_product),
    categories: productCategoriesEntityToDto(db_product),
    createdAt: db_product.createdAt.toISOString(),
  };

  return product;
};
