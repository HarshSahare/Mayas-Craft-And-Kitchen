import { z } from "zod";

export const CategorySortBy = {
  NAME: "name",
  CREATED_AT: "createdAt",
} as const;

export const SortOrder = {
  ASC: "asc",
  DESC: "desc",
} as const;

export const CategoryQueryRequestDto = z
  .object({
    categoryName: z.string().trim().min(1).optional(),
    sortBy: z.enum(CategorySortBy).default(CategorySortBy.CREATED_AT),
    sortOrder: z.enum(SortOrder).default(SortOrder.DESC),
    limit: z.coerce.number().int().min(1).max(20).default(10),
    cursor: z.string().nullable().default(null),
  })

export type CategoryQueryRequestType = z.infer<typeof CategoryQueryRequestDto>;

