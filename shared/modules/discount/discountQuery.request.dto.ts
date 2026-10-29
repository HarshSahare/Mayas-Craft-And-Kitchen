import z from "zod";
import { SortOrder } from "..";

export const DiscountSortBy = z.enum(["name", "value", "createdAt"]);

export const DiscountStatus = z.enum(["ALL", "ACTIVE", "EXPIRED", "UPCOMING"]);

export const DiscountQueryRequestDto = z.object({
  sortBy: DiscountSortBy.default("createdAt"),
  status: DiscountStatus.default("ALL"),
  sortOrder: SortOrder.default("desc"),
  cursor: z.string().nullable().default(null),
  limit: z
    .string()
    .default("10")
    .transform(Number)
    .pipe(z.int().min(1).max(20)),
  value: z
    .string()
    .optional()
    .transform((value) =>
      value === undefined
        ? undefined
        : Number.isNaN(Number(value))
          ? value
          : Number(value),
    )
    .pipe(z.union([z.int().min(1), z.string().min(1)]).optional()),
});

export type DiscountQueryRequestType = z.infer<typeof DiscountQueryRequestDto>;
