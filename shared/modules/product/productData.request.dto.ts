import z from "zod";
import { ProductStatusEnum } from "./getProductById.response";

export const ProductBasicRequestDataDto = z.object({
  title: z.string().min(1, "Title is required"),
  price: z.int().min(1, "Price cannot be negative"),
  description: z
    .string()
    .min(1, "Description is required")
    .max(500, "Description is too long"),
  status: ProductStatusEnum,
  openGraphImageKey: z.string().nullable().default(null),
});

export type ProductBasicRequestDataType = z.infer<
  typeof ProductBasicRequestDataDto
>;
