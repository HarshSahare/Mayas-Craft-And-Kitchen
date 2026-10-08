import { z } from "zod";

import { ProductSortByEnum } from "../product";
import { SortOrder } from "..";

export const CategoryProductQueryRequestDto = z.object({
  productTitle: z.string().trim().min(1).optional(),
  startPrice: z.string().transform(Number).pipe(z.int().min(0)).optional(),
  endPrice: z.string().transform(Number).pipe(z.int().min(0)).optional(),
  rating: z
    .string()
    .transform(Number)
    .pipe(z.number().min(0).max(5))
    .optional(),
  sortBy: ProductSortByEnum,
  sortOrder: SortOrder.default("desc"),
  limit: z
    .string()
    .default("10")
    .transform(Number)
    .pipe(z.int().min(1).max(20)),
  cursor: z.string().nullable().default(null),
});

export type CategoryProductQueryRequestType = z.infer<
  typeof CategoryProductQueryRequestDto
>;
