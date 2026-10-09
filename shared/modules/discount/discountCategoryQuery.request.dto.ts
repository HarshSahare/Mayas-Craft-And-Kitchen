import z from "zod";
import { SortOrder } from "..";

export const DiscountCategorySortBy = z.enum(["name", "createdAt"]);

export const DiscountCategoryQueryRequestDto = z.object({
  sortBy: DiscountCategorySortBy.default("createdAt"),
  sortOrder: SortOrder.default("desc"),
  cursor: z.string().nullable().default(null),
  limit: z
    .string()
    .default("10")
    .transform(Number)
    .pipe(z.int().min(10).max(20)),
  name: z.string().optional(),
});

export type DiscountCategoryQueryRequestType = z.infer<
  typeof DiscountCategoryQueryRequestDto
>;
