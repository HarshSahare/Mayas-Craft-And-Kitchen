import z from "zod";

export const DiscountIdParamsDto = z.object({
  id: z.uuidv7(),
});
