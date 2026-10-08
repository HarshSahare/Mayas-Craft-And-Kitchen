import z from "zod";
import { SortOrder } from "..";

export const ProductSortByEnum = z
  .enum(["title", "price", "rating", "like", "sold", "createdAt"])
  .default("createdAt");

export const ProductQueryRequestDto = z.object({
  productTitle: z.string().optional(),
  startPrice: z.string().transform(Number).pipe(z.int().min(0)).optional(),
  endPrice: z.string().transform(Number).pipe(z.int().min(0)).optional(),
  rating: z
    .string()
    .transform(Number)
    .pipe(z.number().min(0).max(5))
    .optional(),
  sortBy: ProductSortByEnum,
  sortOrder: SortOrder.default("asc"),
  limit: z
    .string()
    .default("10")
    .transform(Number)
    .pipe(z.int().min(1).max(20)),
  cursor: z.string().nullable().default(null),
});

export type ProductQueryRequestType = z.infer<typeof ProductQueryRequestDto>;
