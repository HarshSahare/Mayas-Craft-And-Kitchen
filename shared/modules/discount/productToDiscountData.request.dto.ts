import z from "zod";

export const ProductsToDiscountRequestDataDto = z.object({
  productIds: z.array(z.uuidv7()),
});

export type ProductsToDiscountRequestDataType = z.infer<
  typeof ProductsToDiscountRequestDataDto
>;
