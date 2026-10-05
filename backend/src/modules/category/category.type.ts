import { z } from "zod";

export type CategoryCursorType = {
  name: string;
  createdAt: string;
  id: string;
};

export const CategoryCursorSchema = z.object({
  name: z.string(),
  createdAt: z.string(),
  id: z.uuidv7(),
}) satisfies z.ZodType<CategoryCursorType>;

export type CategoryProductCursorType = {
  id: string;
  title: string;
  price: number;
  createdAt: string;
};

export const CategoryProductCursorSchema = z.object({
  id: z.uuidv7(),
  title: z.string(),
  price: z.int().min(1, "Price cannot be 0 or lower"),
  createdAt: z.string(),
}) satisfies z.ZodType<CategoryProductCursorType>;
