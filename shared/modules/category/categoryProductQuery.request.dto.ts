import { z } from "zod";
import { SortOrder } from "./categoryQuery.request.dto";

export const CategoryProductSortBy = {
  TITLE: "title",
  CREATED_AT: "createdAt",
  PRICE: "price",
} as const;

export const CategoryProductQueryRequestDto = z.object({
  productTitle: z.string().trim().min(1).optional(),
  sortBy: z
    .enum(CategoryProductSortBy)
    .default(CategoryProductSortBy.CREATED_AT),
  sortOrder: z.enum(SortOrder).default(SortOrder.DESC),
  limit: z.coerce.number().int().min(1).max(20).default(10),
  cursor: z.string().nullable().default(null),
});

export type CategoryProductQueryRequestType = z.infer<
  typeof CategoryProductQueryRequestDto
>;
