import z from "zod";

const products = z.object({
  id: z.uuidv7(),
  title: z.string(),
  openGraphImageKey: z.string().nullable(),
  description: z.string(),
  price: z.int(),
});

export const CategoryProductQueryResponseDto = z.object({
  hasMore: z.boolean().default(false),
  products: z.array(products),
  nextCursor: z.string().nullable().default(null),
});

export type CategoryProductQueryResponseType = z.infer<
  typeof CategoryProductQueryResponseDto
>;
