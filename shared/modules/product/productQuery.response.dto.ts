import z from "zod";
import { ProductStatusEnum } from "./getProductById.response";

const products = z.object({
  status: ProductStatusEnum.optional(),
  id: z.uuidv7(),
  title: z.string(),
  description: z.string(),
  price: z.int().min(0),
  newPrice: z.int().min(0).optional(),
  openGraphImageKey: z.string().nullable(),
  likeCount: z.int().positive(),
  ratingCount: z.int().positive(),
  ratingAvg: z.number().min(0).max(5).optional(),
  soldCount: z.int().positive(),
});

export const ProductQueryResponseDto = z.object({
  hasMore: z.boolean().default(false),
  products: z.array(products),
  nextCursor: z.string().nullable(),
});

export type ProductQueryResponseType = z.infer<typeof ProductQueryResponseDto>;
