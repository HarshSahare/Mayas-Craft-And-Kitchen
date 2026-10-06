import z from "zod";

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
  sortOrder: z.enum(["asc", "desc"]).default("asc"),
  limit: z.int().min(0).max(20).default(10),
  cursor: z.string().nullable().default(null),
});

export type ProductQueryRequestType = z.infer<typeof ProductQueryRequestDto>;
