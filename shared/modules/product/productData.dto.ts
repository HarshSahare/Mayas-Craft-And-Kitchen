import z from "zod";
import { ProductStatus } from "./product.types";


export const ProductBasicDataDto = z.object({
  title: z.string().min(1, "Title is required"),
  price: z.int().min(1, "Price cannot be negative"),
  description: z
    .string()
    .min(1, "Description is required")
    .max(500, "Description is too long"),
  status: z.enum(ProductStatus).default(ProductStatus.DRAFT),
  openGraphImageKey: z.string().nullable().default(null),
  
});
