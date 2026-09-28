import z from "zod";

export const ProductCategoryRelationDataDto = z.object({
  categoryIds: z
    .array(z.uuidv7())
    .min(1, "At least one category id is required"),
});
