import z from "zod";

export const CategoryProductDiscountRequestDataDto = z.object({
  discountId: z.uuidv7(),
});

export type CategoryProductDiscountRequestType = z.infer<
  typeof CategoryProductDiscountRequestDataDto
>;
