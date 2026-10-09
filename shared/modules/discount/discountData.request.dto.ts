import z from "zod";

export const DiscountType = z.enum(["PERCENTAGE", "FIXED"]);

export const DiscountDataRequestDto = z.object({
  name: z.string(),
  type: DiscountType.default("PERCENTAGE"),
  value: z.number().int().min(1),
  startDate: z
    .string()
    .transform((value) => new Date(value))
    .optional(),
  endDate: z
    .string()
    .transform((value) => new Date(value))
    .optional(),
});
export type DiscountDataRequestType = z.infer<typeof DiscountDataRequestDto>;
