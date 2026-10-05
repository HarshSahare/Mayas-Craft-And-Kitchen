import z from "zod";

export const ProductBasicResponseDataDto = z.object({
  id: z.uuidv7()
});

export type ProductBasicResponseDataType = z.infer<typeof ProductBasicResponseDataDto>