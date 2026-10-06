import z from "zod";

export const ProductQueryRequestDto = z.object({
  productTitle: z.string().optional(),
  sortBy: z.enum(["title", "price", "createdAt"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("asc"),
  limit: z.int().min(0).max(20).default(10),
  cursor: z.string().nullable().default(null),
});

export type ProductQueryRequestType = z.infer<typeof ProductQueryRequestDto>;
