import z from "zod";

const productImageDataDto = z.object({
  storageKey: z.string().min(1),
  displayOrder: z
    .int()
    .min(0, "Display order cannot be lower than 0 for images")
    .max(10),
});

export const ProductImagesRequestDataDto = z.object({
  images: z
    .array(productImageDataDto)
    .min(1, "At least one product Image is required"),
});

export type ProductImageRequestDataType = z.infer<
  typeof ProductImagesRequestDataDto
>;
