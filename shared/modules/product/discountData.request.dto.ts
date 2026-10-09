import z from "zod";

export const ProductDiscountRequestDataDto = z.object({
  discountId: z.uuidv7(),
});
