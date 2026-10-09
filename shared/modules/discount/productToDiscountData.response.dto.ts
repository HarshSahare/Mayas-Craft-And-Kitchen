import z from "zod";

export const ProductsToDiscountResponseDataDto = z.object({
  conflictIds: z.array(z.uuidv7()),
});

export type ProductsToDiscountResponseDataType = z.infer<
  typeof ProductsToDiscountResponseDataDto
>;
