import { z } from "zod";
import { SortOrder } from "..";

export const CategorySortBy = {
  NAME: "name",
  CREATED_AT: "createdAt",
} as const;

export const CategoryQueryRequestDto = z.object({
  categoryName: z.string().trim().min(1).optional(),
  sortBy: z.enum(CategorySortBy).default(CategorySortBy.CREATED_AT),
  sortOrder: SortOrder.default("desc"),
  limit: z
    .string()
    .default("10")
    .transform(Number)
    .pipe(z.int().min(1).max(20)),
  cursor: z.string().nullable().default(null),
});

export type CategoryQueryRequestType = z.infer<typeof CategoryQueryRequestDto>;
