import { ProductStatus } from "shared/modules/product";
import z from "zod";

type ProductImage = {
  storageKey: string;
  displayOrder: number;
};

type ProductHighlight = {
  label: string;
  value: string;
  displayOrder: number;
};

export type ProductOptionValueData = {
  text: string;
  priceDelta: number;
  displayOrder: number;
};

type ProductOption = {
  label: string;
  displayOrder: number;
  values: ProductOptionValueData[];
};

type ProductDetail = {
  text: string;
  displayOrder: number;
};

export type ProductBasicData = {
  openGraphImageKey: string | null;
  title: string;
  description: string;
  price: number;
  status: ProductStatus;
};

export type ProductImageData = {
  images: ProductImage[];
};

export type ProductHighlightData = {
  highlights: ProductHighlight[];
};

export type ProductOptionData = {
  options: ProductOption[];
};

export type ProductDetailData = {
  details: ProductDetail[];
};

export type ProductDeliveryInfoData = {
  title: string;
  description: string;
};

export type ProductCategoriesRelationData = {
  categoryIds: string[];
};

export enum ProductSortByEnum {
  TITLE = "title",
  PRICE = "price",
  CREATED_AT = "createdAt",
}

export const ProductQueryCursor = z.object({
  id: z.uuidv7(),
  title: z.string(),
  price: z.int(),
  createdAt: z.string(),
});

export type ProductQueryCursorType = z.infer<typeof ProductQueryCursor>;
