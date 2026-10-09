import z from "zod";

const DiscountProduct = z.object({
  id: z.uuidv7(),
  openGraphImageKey: z.string().nullable(),
  title: z.string(),
  description: z.string(),
  ratingAvg: z.int().min(1).max(5),
  likeCount: z.int().min(0),
  soldCount: z.int().min(0),
});

export const DiscountProductQueryResponseDto = z.object({
  nextCursor: z.string().nullable(),
  products: z.array(DiscountProduct),
  hasMore: z.boolean(),
});

export type DiscountProductQueryResponseType = z.infer<
  typeof DiscountProductQueryResponseDto
>;
