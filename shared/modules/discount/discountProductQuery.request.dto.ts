import z from "zod";
import { SortOrder } from "..";

export const DiscountProductSortBy = z.enum(["title", "createdAt"]);

export const DiscountProductQueryRequestDto = z.object({
  sortBy: DiscountProductSortBy.default("createdAt"),
  sortOrder: SortOrder.default("desc"),
  cursor: z.string().nullable().default(null),
  limit: z
    .string()
    .default("10")
    .transform(Number)
    .pipe(z.int().min(1).max(20)),
  title: z.string().optional(),
});

export type DiscountProductQueryRequestType = z.infer<
  typeof DiscountProductQueryRequestDto
>;
