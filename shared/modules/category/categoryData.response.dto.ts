import z from "zod";

export const CategoryDataResponseDto = z.object({
  id: z.uuidv7(),
  name: z.string(),
});

export type CategoryDataResponseType = z.infer<typeof CategoryDataResponseDto>;
