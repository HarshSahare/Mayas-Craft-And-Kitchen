import z from "zod";
import { ProductStatusEnum } from "../product";

const products = z.object({
  status: ProductStatusEnum.optional(),
  id: z.uuidv7(),
  title: z.string(),
  openGraphImageKey: z.string().nullable(),
  description: z.string(),
  price: z.int(),
  newPrice: z.int().min(0).optional(),
  likeCount: z.int().positive(),
  ratingCount: z.int().positive(),
  ratingAvg: z.int().positive().min(0).max(5),
  soldCount: z.int().positive(),
});

export const CategoryProductQueryResponseDto = z.object({
  hasMore: z.boolean().default(false),
  products: z.array(products),
  nextCursor: z.string().nullable().default(null),
});

export type CategoryProductQueryResponseType = z.infer<
  typeof CategoryProductQueryResponseDto
>;
