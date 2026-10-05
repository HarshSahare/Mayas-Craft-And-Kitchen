import z from "zod";

export const ProductDeliveryInfoRequestDataDto = z.object({
  title: z.string().min(1, "Delivery title cannot be empty"),
  description: z
    .string()
    .min(0, "Delivery Description is not optional")
    .max(500, "Delivery Description too big"),
});

export type ProductDeliveryInfoRequestDataType = z.infer<
  typeof ProductDeliveryInfoRequestDataDto
>;
