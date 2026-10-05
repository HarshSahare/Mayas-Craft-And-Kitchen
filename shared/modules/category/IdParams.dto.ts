import z from "zod";

export const CategoryIdParamDto = z.object({
  id: z.uuidv7(),
});
