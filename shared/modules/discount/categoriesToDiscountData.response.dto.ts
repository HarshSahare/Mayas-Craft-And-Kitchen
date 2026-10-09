import z from "zod";

export const CategoriesToDiscountResponseDataDto = z.object({
  conflictIds: z.array(z.uuidv7()).min(1),
});

export type CategoriesToDiscountResponseDataType = z.infer<
  typeof CategoriesToDiscountResponseDataDto
>;
