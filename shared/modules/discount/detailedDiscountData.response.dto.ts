import z from "zod";
import { DiscountType } from "./discountData.request.dto";

const DiscountProduct = z.object({
  openGraphImageKey: z.string().nullable(),
  id: z.uuidv7(),
  title: z.string(),
  description: z.string(),
  price: z.int().min(1),
});

const DiscountCategory = z.object({
  id: z.uuidv7(),
  name: z.string(),
});

export const DetailedDiscountDataResponseDto = z.object({
  id: z.uuidv7(),
  name: z.string(),
  value: z.int(),
  type: DiscountType,
  startDate: z.date(),
  endDate: z.date().nullable(),
  createdAt: z.date(),
  products: z.array(DiscountProduct),
  categories: z.array(DiscountCategory),
});

export type DetailedDiscountDataResponseType = z.infer<
  typeof DetailedDiscountDataResponseDto
>;
