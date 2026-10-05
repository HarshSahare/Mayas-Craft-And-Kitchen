import z from "zod";

export const CategoryDataRequestDto = z.object({
  name: z.string(),
  parentId: z.uuidv7(),
});

export type CategoryDataRequestType = z.infer<typeof CategoryDataRequestDto>;
