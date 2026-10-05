import z from "zod";

const categories = z.object({
  id: z.uuidv7(),
  name: z.string,
});

export const CategoryQueryResponseDto = z.object({
  hasMore: z.boolean().default(false),
  categories: z.array(categories),
  nextCursor: z.string().nullable().default(null),
});

export type CategoryQueryResponseType = z.infer<
  typeof CategoryQueryResponseDto
>;
