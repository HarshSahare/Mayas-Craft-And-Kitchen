import z from "zod";
import { DiscountType } from "./discountData.request.dto";

export const DetailedDiscountDataResponseDto = z.object({
  id: z.uuidv7(),
  name: z.string(),
  value: z.int(),
  type: DiscountType,
  startDate: z.date(),
  endDate: z.date().nullable(),
  createdAt: z.date(),
});

export type DetailedDiscountDataResponseType = z.infer<
  typeof DetailedDiscountDataResponseDto
>;
