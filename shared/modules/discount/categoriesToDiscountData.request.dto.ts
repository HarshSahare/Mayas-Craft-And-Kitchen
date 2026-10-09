import z from "zod";

export const CategoriesToDiscountRequestDataDto = z.object({
  categoryIds: z.array(z.uuidv7()).min(1),
});

export type CategoriesToDiscountRequestDataType = z.infer<
  typeof CategoriesToDiscountRequestDataDto
>;
