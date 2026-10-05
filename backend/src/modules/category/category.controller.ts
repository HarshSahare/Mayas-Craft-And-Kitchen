import { Request, Response } from "express";
import { CategoryService } from "./category.service";
import { successResponse } from "../../utils/apiResponse";
import {
  CategoryDataRequestDto,
  CategoryIdParamDto,
  CategoryProductDataDto,
  CategoryProductQueryRequestDto,
  CategoryQueryRequestDto,
} from "shared/modules/category";

export class CategoryController {
  constructor(private service: CategoryService) {}

  createCategory = async (req: Request, res: Response) => {
    const parameter = CategoryDataRequestDto.parse(req.body);
    const category = this.service.createCategory(parameter);
    res.status(201).json(successResponse("Successfully Created", category));
  };

  updateCategory = async (req: Request, res: Response) => {
    const { id } = CategoryIdParamDto.parse(req.params);
    const parameter = CategoryDataRequestDto.parse(req.body);
    await this.service.updateCategory(id, parameter);
    res.status(200).json(successResponse("Successfully Updated", null));
  };

  deleteCategory = async (req: Request, res: Response) => {
    const { id } = CategoryIdParamDto.parse(req.params);
    await this.service.deleteCategory(id);
    res.status(200).json(successResponse("Deleted Successfully", null));
  };

  getCategoryProducts = async (req: Request, res: Response) => {
    const { id } = CategoryIdParamDto.parse(req.params);
    const parameter = CategoryProductQueryRequestDto.parse(req.query);
    const product = await this.service.getCategoryProducts(id, parameter);
    res.status(200).json(successResponse("Successfully Fetched", product));
  };

  addProductsToCategory = async (req: Request, res: Response) => {
    const { id } = CategoryIdParamDto.parse(req.params);
    const parameter = CategoryProductDataDto.parse(req.body);
    await this.service.addProductsToCategory(id, parameter);
    res.status(200).json(successResponse("Successfully Add products", null));
  };

  removeProductsFromCategory = async (req: Request, res: Response) => {
    const { id } = CategoryIdParamDto.parse(req.params);
    const parameter = CategoryProductDataDto.parse(req.body);

    await this.service.removeProductsFromCategory(id, parameter);
    res
      .status(200)
      .json(successResponse("Successfully Deleted Products", null));
  };

  getRootCategory = async (_req: Request, res: Response) => {
    const category = await this.service.getRootCategory();
    res.status(200).json(successResponse("Successfully fetched", category));
  };

  getChildCategories = async (req: Request, res: Response) => {
    const { id } = CategoryIdParamDto.parse(req.params);
    const parameter = CategoryQueryRequestDto.parse(req.query);
    const categories = await this.service.getChildCategories(id, parameter);

    res
      .status(200)
      .json(successResponse("Successfully fetched the category", categories));
  };

  getCategories = async (req: Request, res: Response) => {
    const parameter = CategoryQueryRequestDto.parse(req.query);
    const categories = await this.service.getCategories(parameter);

    res.status(200).json(successResponse("Successfully Fetched", categories));
  };
}
