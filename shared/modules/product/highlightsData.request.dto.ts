import z from "zod";

const productHighLightDataDto = z.object({
  label: z
    .string()
    .min(1, "Label for highlights cannot be empty")
    .max(50, "Label for highlights cannot be more than 50 char"),
  value: z
    .string()
    .min(1, "Value for highlights cannot be empty")
    .max(50, "Value for highlights cannot be more than 50 char"),
  displayOrder: z
    .int()
    .min(0, "Display order cannot be lower than 0 for highlights "),
});

export const ProductHighLightsDataRequestDto = z.object({
  highlights: z
    .array(productHighLightDataDto)
    .min(1, "at least one highlight is required"),
});

export type ProductHighlightsRequestDataType = z.infer<
  typeof ProductHighLightsDataRequestDto
>;
