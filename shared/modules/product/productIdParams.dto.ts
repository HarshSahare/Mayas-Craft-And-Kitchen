import z from "zod";

export const productIdParamDto = z.object({
  id: z.uuidv7().min(1, "Product ID is required"),
});

