import { Request, Response } from "express";
import { CategoryService } from "./category.service";
import { successResponse } from "../../utils/apiResponse";
import {
  CategoryDataRequestDto,
  CategoryIdParamDto,
  CategoryProductDataDto,
  CategoryProductDiscountRequestDataDto,
  CategoryProductQueryRequestDto,
  CategoryQueryRequestDto,
} from "shared/modules/category";
import { ApiError } from "../../utils/apiError";

export class CategoryController {
  constructor(private service: CategoryService) {}

  private requireAuth = (req: Request) => {
    if (!req.auth) {
      throw new ApiError("UNAUTHORIZED", "Authentication required", 401);
    }
    return req.auth;
  };

  createCategory = async (req: Request, res: Response) => {
    const auth = this.requireAuth(req);
    const parameter = CategoryDataRequestDto.parse(req.body);
    const category = this.service.createCategory(auth.userId, parameter);
    res.status(201).json(successResponse("Successfully Created", category));
  };

  getCategory = async (req: Request, res: Response) => {
    const { id } = CategoryIdParamDto.parse(req.params);
    const result = await this.service.getCategoryById(id);
    res.status(200).json(successResponse("Successfully Fetched", result));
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
    const auth = this.requireAuth(req);
    const { id } = CategoryIdParamDto.parse(req.params);
    const parameter = CategoryProductDataDto.parse(req.body);
    await this.service.addProductsToCategory(auth.userId, id, parameter);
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

  addDiscount = async (req: Request, res: Response) => {
    const { id } = CategoryIdParamDto.parse(req.params);
    const parameter = CategoryProductDiscountRequestDataDto.parse(req.body);
    await this.service.addToDiscount(id, parameter.discountId);
    res.status(200).json(successResponse("Successfully Added", null));
  };

  updateDiscount = async (req: Request, res: Response) => {
    const { id } = CategoryIdParamDto.parse(req.params);
    const parameter = CategoryProductDiscountRequestDataDto.parse(req.body);
    await this.service.updateDiscount(id, parameter.discountId);
    res.status(200).json(successResponse("Successfully Updated", null));
  };

  removeDiscount = async (req: Request, res: Response) => {
    const { id } = CategoryIdParamDto.parse(req.params);
    await this.service.removeDiscount(id);
    res.status(200).json(successResponse("Successfully Removed", null));
  };

  addToHomepage = async (req: Request, res: Response) => {
    const { id } = CategoryIdParamDto.parse(req.params);
    await this.service.addToHomepage(id);
    res.status(200).json(successResponse("Successfully Added", null));
  };

  removeFromHomepage = async (req: Request, res: Response) => {
    const { id } = CategoryIdParamDto.parse(req.params);
    await this.service.removeFromHomepage(id);
    res.status(200).json(successResponse("Successfully Removed", null));
  };
}
