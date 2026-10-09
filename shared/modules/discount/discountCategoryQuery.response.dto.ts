import z from "zod";

const DiscountCategory = z.object({
  id: z.uuidv7(),
  name: z.string(),
});

export const DiscountCategoryQueryResponseDto = z.object({
  hasMore: z.boolean(),
  categories: z.array(DiscountCategory),
  nextCursor: z.string().nullable(),
});

export type DiscountCategoryQueryResponseType = z.infer<
  typeof DiscountCategoryQueryResponseDto
>;
