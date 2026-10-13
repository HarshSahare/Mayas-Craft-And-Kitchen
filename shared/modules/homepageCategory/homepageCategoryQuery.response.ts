import z from "zod";

export const HomepageCategoryQueryResponse = z.array(
  z.object({
    displayOrder: z.int().min(0),
    category: z.object({
      id: z.uuidv7(),
      name: z.string(),
      products: z.array(
        z.object({
          id: z.string(),
          title: z.string(),
          price: z.int().min(1),
          newPrice: z.int().min(1),
          openGraphImageKey: z.string().nullable(),
          likeCount: z.int().min(0),
          soldCount: z.int().min(0),
          ratingCount: z.int().min(0),
          ratingAvg: z.int().min(0),
        }),
      ),
    }),
  }),
);

export type HomepageCategoryQueryResponseType = z.infer<
  typeof HomepageCategoryQueryResponse
>;
