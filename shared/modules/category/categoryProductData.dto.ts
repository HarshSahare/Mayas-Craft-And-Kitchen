import z from "zod";

export const CategoryProductDataDto = z.object({
    productIds : z.array(z.string()).min(1,"At least 1 id is required to use this route")
})


export type CategoryProductDataType = z.infer<typeof CategoryProductDataDto>