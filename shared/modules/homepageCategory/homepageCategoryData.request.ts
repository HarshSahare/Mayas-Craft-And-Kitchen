import z from "zod";

export const HomepageCategoryParentEnum = z.enum(["KITCHEN", "CRAFT"]);

export type HomepageCategoryParentType = z.infer<
  typeof HomepageCategoryParentEnum
>;

export const HomepageCategoryData = z.object({
  categories: z
    .array(
      z.object({
        categoryId: z.uuidv7(),
        displayOrder: z.int().min(0),
      }),
    )
    .min(1),
});

export type HomepageCategoryDataType = z.infer<typeof HomepageCategoryData>;
