import z from "zod";

const productOptionValueDataDto = z.object({
  text: z.string(),
  priceDelta: z.int().min(0, "Price cannot be below 0"),
  displayOrder: z.int(),
});

const productOptionDataDto = z.object({
  label: z
    .string()
    .min(1, "Label for highlights cannot be empty")
    .max(20, "Label for highlights cannot be more than 20 char"),
  values: z
    .array(productOptionValueDataDto)
    .min(1, "At least one value should be provided"),
  displayOrder: z
    .int()
    .min(0, "Display order cannot be lower than 0 for options"),
});

export const ProductOptionsRequestDataDto = z.object({
  options: z
    .array(productOptionDataDto)
    .min(1, "At least one option is required"),
});

export type ProductOptionsRequestDataType = z.infer<
  typeof ProductOptionsRequestDataDto
>;
