import z from "zod";

export const DiscountTypeEnum = z.enum(["FIXED", "PERCENTAGE"]);

export type DiscountType = z.infer<typeof DiscountTypeEnum>;

export const DiscountCursor = z.object({
  id: z.uuidv7(),
  name: z.string(),
  value: z.number(),
  createdAt: z.date(),
  endDate: z.date(),
});

export type DiscountCursorType = z.infer<typeof DiscountCursor>;

export const DiscountProductCursor = z.object({
  id: z.uuidv7(),
  title: z.uuidv7(),
  createdAt: z.date(),
});

export type DiscountProductCursorType = z.infer<typeof DiscountProductCursor>;

export const DiscountCategoryCursor = z.object({
  id: z.uuidv7(),
  name: z.uuidv7(),
  createdAt: z.date(),
});

export type DiscountCategoryCursorType = z.infer<typeof DiscountCategoryCursor>;

export type DiscountStatusFilter = "ALL" | "ACTIVE" | "EXPIRED" | "UPCOMING";
