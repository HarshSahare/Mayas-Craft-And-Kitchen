import z from "zod";
import { DiscountType } from "../discount";

export const getCategoryByIdResponseDataDto = z.object({
  name: z.string(),
  parent: z
    .object({
      id: z.uuidv7(),
      name: z.string(),
    })
    .nullable(),
  discount: z
    .object({
      id: z.uuidv7(),
      name: z.string(),
      type: DiscountType,
      value: z.int().min(0),
    })
    .nullable(),
});

export type getCategoryByIdResponseType = z.infer<
  typeof getCategoryByIdResponseDataDto
>;
