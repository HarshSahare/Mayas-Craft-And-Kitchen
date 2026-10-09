import z from "zod";

export const ProductStatusEnum = z
  .enum(["DRAFT", "HIDDEN", "ACTIVE"])
  .default("DRAFT");

export type ProductStatus = z.infer<typeof ProductStatusEnum>;

const ProductImageResponse = z.object({
  id: z.uuidv7(),
  storageKey: z.string(),
  displayOrder: z.int().min(0),
});

const ProductHighlightResponse = z.object({
  id: z.uuidv7(),
  label: z.string(),
  value: z.string(),
  displayOrder: z.int().min(0),
});

const ProductOptionValueResponse = z.object({
  id: z.uuidv7(),
  text: z.string(),
  priceDelta: z.int().min(1),
  displayOrder: z.int().min(0),
});

const ProductOptionResponse = z.object({
  id: z.uuidv7(),
  label: z.string(),
  displayOrder: z.int().min(0),
  values: z.array(ProductOptionValueResponse),
});

const ProductDetailResponse = z.object({
  id: z.uuidv7(),
  text: z.string(),
  displayOrder: z.int().min(0),
});

const ProductDeliveryInfoResponse = z.object({
  id: z.uuidv7(),
  title: z.string(),
  description: z.string(),
});

const ProductCategoriesResponse = z.object({
  id: z.uuidv7(),
  name: z.string(),
});

export const GetProductByIdResponseDto = z.object({
  id: z.string(),
  openGraphImageKey: z.string().nullable(),
  title: z.string(),
  description: z.string(),
  price: z.number(),
  newPrice: z.number().min(1).optional(),
  discountId: z.uuidv7().optional(),
  discountName: z.string().optional(),
  status: ProductStatusEnum,
  images: z.array(ProductImageResponse),
  likeCount: z.int().positive(),
  ratingCount: z.int().positive(),
  ratingAvg: z.number().min(0).max(5).optional(),
  soldCount: z.int().positive(),
  highlights: z.array(ProductHighlightResponse),
  options: z.array(ProductOptionResponse),
  details: z.array(ProductDetailResponse),
  deliveryInfo: ProductDeliveryInfoResponse.nullable(),
  categories: z.array(ProductCategoriesResponse),
  createdAt: z.string(),
});

export type GetProductByIdResponseType = z.infer<
  typeof GetProductByIdResponseDto
>;
