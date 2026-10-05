import z from "zod";

const ProductDetailDataDto = z.object({
  text: z
    .string()
    .min(1, "text for product detail cannot be empty")
    .max(500, "text for product detail cannot be more than 500 char"),
  displayOrder: z
    .int()
    .min(0, "Display order cannot be lower than 0 for product detail "),
});

export const ProductDetailsRequestDataDto = z.object({
  details: z
    .array(ProductDetailDataDto)
    .min(1, "At least one detail is required"),
});

export type ProductDetailsRequestDataType = z.infer<
  typeof ProductDetailsRequestDataDto
>;
