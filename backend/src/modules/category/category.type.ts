import { z } from "zod";

export const CategoryCursorSchema = z.object({
  name: z.string(),
  createdAt: z.string(),
  id: z.uuidv7(),
});

export type CategoryCursorType = z.infer<typeof CategoryCursorSchema>;

export const CategoryProductCursorSchema = z.object({
  id: z.uuidv7(),
  title: z.string(),
  price: z.int().min(1, "Price cannot be 0 or lower"),
  likeCount: z.int().positive(),
  soldCount: z.int().positive(),
  ratingAvg: z.number().min(0).max(5),
  createdAt: z.string(),
});

export type CategoryProductCursorType = z.infer<
  typeof CategoryProductCursorSchema
>;
