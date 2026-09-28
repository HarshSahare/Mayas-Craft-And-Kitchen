import {
  ProductCategoriesResponse,
  ProductDeliveryInfoResponse,
  ProductDetailResponse,
  ProductHighlightResponse,
  ProductImageResponse,
  ProductOptionResponse,
  ProductResponse,
  ProductStatus,
} from "shared/modules/product";
import { Prisma } from "../../generated/prisma/client";
import { env } from "../../config/env";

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
  };
}>;

const productDetailEntityToDto = (
  db_product: ProductWithRelations,
): ProductDetailResponse[] => {
  return db_product.details.map((d) => ({
    id: d.id,
    text: d.text,
    displayOrder: d.displayOrder,
  }));
};

const productDeliveryInfoEntityToDto = (
  db_product: ProductWithRelations,
): ProductDeliveryInfoResponse | null => {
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
): ProductImageResponse[] => {
  return db_product.images.map((i) => ({
    id: i.id,
    storageKey: `${env.MINIO_ENDPOINT}/${env.MINIO_BUCKET}/${i.storageKey}`,
    displayOrder: i.displayOrder,
  }));
};

const productOptionEntityToDto = (
  db_product: ProductWithRelations,
): ProductOptionResponse[] => {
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
): ProductHighlightResponse[] => {
  return db_product.highlights.map((h) => ({
    id: h.id,
    displayOrder: h.displayOrder,
    label: h.label,
    value: h.value,
  }));
};

const productCategoriesEntityToDto = (
  data: ProductWithRelations,
): ProductCategoriesResponse[] => {
  const ids = data.categories.flatMap((categoryItem) => [
    { id: categoryItem.category.id, name: categoryItem.category.name },
  ]);

  return ids;
};

export const productEntityToDto = (
  db_product: ProductWithRelations,
): ProductResponse => {
  const product: ProductResponse = {
    id: db_product.id,
    status: db_product.status as ProductStatus,
    openGraphImageKey: db_product.openGraphImageKey,
    title: db_product.title,
    description: db_product.description,
    price: db_product.price,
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
