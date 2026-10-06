import { z } from "zod";
import { SortOrder } from "./categoryQuery.request.dto";
import { ProductSortByEnum } from "../product";

export const CategoryProductQueryRequestDto = z.object({
  productTitle: z.string().trim().min(1).optional(),
  startPrice: z.string().transform(Number).pipe(z.int().min(0)).optional(),
  endPrice: z.string().transform(Number).pipe(z.int().min(0)).optional(),
  rating: z.string().transform(Number).pipe(z.number().min(0).max(5)).optional(),
  sortBy: ProductSortByEnum,
  sortOrder: z.enum(SortOrder).default(SortOrder.DESC),
  limit: z.coerce.number().int().min(1).max(20).default(10),
  cursor: z.string().nullable().default(null),
});

export type CategoryProductQueryRequestType = z.infer<
  typeof CategoryProductQueryRequestDto
>;
