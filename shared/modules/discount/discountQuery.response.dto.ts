import z from "zod";
import { DiscountType } from "./discountData.request.dto";

const Discount = z.object({
  id: z.uuidv7(),
  name: z.string(),
  type: DiscountType,
  value: z.int().min(1),
  startDate: z.date(),
  endDate: z.date().nullable(),
});

export const DiscountQueryResponseDto = z.object({
  hasMore: z.boolean(),
  discounts: z.array(Discount),
  nextCursor: z.string().nullable(),
});

export type DiscountQueryResponseType = z.infer<
  typeof DiscountQueryResponseDto
>;
