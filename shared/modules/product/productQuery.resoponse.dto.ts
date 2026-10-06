import z from "zod";

const products = z.object({
  id: z.uuidv7(),
  title: z.string(),
  description: z.string(),
  price: z.int().min(0),
  openGraphImageKey: z.string().nullable(),
});

export const ProductQueryResponseDto = z.object({
  hasMore: z.boolean().default(false),
  products: z.array(products),
  nextCursor: z.string().nullable(),
});

export type ProductQueryResponseType = z.infer<typeof ProductQueryResponseDto>;
