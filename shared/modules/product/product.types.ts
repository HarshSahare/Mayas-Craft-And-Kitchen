export enum ProductStatus {
  DRAFT = "DRAFT",
  HIDDEN = "HIDDEN",
  ACTIVE = "ACTIVE",
}

export type ProductImageResponse = {
  id: string;
  storageKey: string;
  displayOrder: number;
};

export type ProductHighlightResponse = {
  id: string;
  label: string;
  value: string;
  displayOrder: number;
};

export type ProductOptionValueResponse = {
  id: string;
  text: string;
  priceDelta: number;
  displayOrder: number;
};

export type ProductOptionResponse = {
  id: string;
  label: string;
  displayOrder: number;
  values: ProductOptionValueResponse[];
};

export type ProductDetailResponse = {
  id: string;
  text: string;
  displayOrder: number;
};

export type ProductDeliveryInfoResponse = {
  id: string;
  title: string;
  description: string;
};

export type ProductCategoriesResponse = {
  id: string;
  name: string;
};

export type ProductResponse = {
  id: string;
  openGraphImageKey: string | null;
  title: string;
  description: string;
  price: number;
  status: ProductStatus;
  images: ProductImageResponse[];
  highlights: ProductHighlightResponse[];
  options: ProductOptionResponse[];
  details: ProductDetailResponse[];
  deliveryInfo: ProductDeliveryInfoResponse | null;
  categories: ProductCategoriesResponse[];
  createdAt: string;
};
