import z from "zod";
import { HomepageCategoryParentEnum } from "./homepageCategoryData.request";

export const HomepageCategoryParentParam = z.object({
  parent: HomepageCategoryParentEnum,
});

export type HomepageCategoryParentParamType = z.infer<
  typeof HomepageCategoryParentParam
>;
