import { Request, Response } from "express";
import { HomepageCategoryService } from "./homeCategory.service";
import {
  HomepageCategoryData,
  HomepageCategoryParentParam,
} from "shared/modules/homepageCategory";
import { successResponse } from "../../utils/apiResponse";

export class HomepageCategoryController {
  constructor(private service: HomepageCategoryService) {}

  getHomepageCategory = async (req: Request, res: Response) => {
    const { parent } = HomepageCategoryParentParam.parse(req.params);
    const result = await this.service.getHomepageCategories(parent);
    res.status(200).json(successResponse("Successfully Fetched", result));
  };

  updateHomepageCategory = async (req: Request, res: Response) => {
    const { parent } = HomepageCategoryParentParam.parse(req.params);
    const parameter = HomepageCategoryData.parse(req.body);
    await this.service.updateHomepageCategories(parent, parameter);
    res.status(200).json(successResponse("Successfully updated", null));
  };

  clearHomepageCategory = async (req: Request, res: Response) => {
    const { parent } = HomepageCategoryParentParam.parse(req.params);
    await this.service.clearHomepageCategories(parent);
    res.status(200).json(successResponse("Successfully Cleared", null));
  };
}
