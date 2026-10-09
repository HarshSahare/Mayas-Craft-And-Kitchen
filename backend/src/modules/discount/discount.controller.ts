import { Request, Response } from "express";
import { DiscountService } from "./discount.service";
import {
  CategoriesToDiscountRequestDataDto,
  DiscountCategoryQueryRequestDto,
  DiscountDataRequestDto,
  DiscountIdParamsDto,
  DiscountProductQueryRequestDto,
  DiscountQueryRequestDto,
  ProductsToDiscountRequestDataDto,
} from "shared/modules/discount";
import { successResponse } from "../../utils/apiResponse";

export class DiscountController {
  constructor(private service: DiscountService) {}

  getDiscounts = async (req: Request, res: Response) => {
    const parameters = DiscountQueryRequestDto.parse(req.query);
    const result = await this.service.getDiscounts(parameters);
    res.status(200).json(successResponse("Successfully Fetched", result));
  };

  getDiscountById = async (req: Request, res: Response) => {
    const { id } = DiscountIdParamsDto.parse(req.params);
    const result = await this.service.getDiscountById(id);
    res.status(200).json(successResponse("Successfully Fetched", result));
  };

  createDiscount = async (req: Request, res: Response) => {
    const parameters = DiscountDataRequestDto.parse(req.body);
    const result = await this.service.createDiscount(parameters);
    res.status(201).json(successResponse("Successfully Created", result));
  };

  updateDiscount = async (req: Request, res: Response) => {
    const { id } = DiscountIdParamsDto.parse(req.params);
    const parameters = DiscountDataRequestDto.parse(req.body);
    await this.service.updateDiscount(id, parameters);
    res.status(200).json(successResponse("Successfully Updated", null));
  };

  deleteDiscount = async (req: Request, res: Response) => {
    const { id } = DiscountIdParamsDto.parse(req.params);
    await this.service.deleteDiscount(id);
    res.status(200).json(successResponse("Successfully Deleted", null));
  };

  getDiscountProducts = async (req: Request, res: Response) => {
    const { id } = DiscountIdParamsDto.parse(req.params);
    const parameters = DiscountProductQueryRequestDto.parse(req.query);
    const result = await this.service.getDiscountProducts(id, parameters);
    res.status(200).json(successResponse("Successfully Fetched", result));
  };

  addProductsToDiscount = async (req: Request, res: Response) => {
    const { id } = DiscountIdParamsDto.parse(req.params);
    const parameters = ProductsToDiscountRequestDataDto.parse(req.body);
    const result = await this.service.addProductsToDiscount(id, parameters);
    res.status(200).json(successResponse("Successfully Added", result));
  };

  removeProductsFromDiscount = async (req: Request, res: Response) => {
    const { id } = DiscountIdParamsDto.parse(req.params);
    const parameters = ProductsToDiscountRequestDataDto.parse(req.body);
    await this.service.removeProductsFromDiscount(id, parameters);
    res.status(200).json(successResponse("Successfully Removed", null));
  };

  getDiscountCategories = async (req: Request, res: Response) => {
    const { id } = DiscountIdParamsDto.parse(req.params);
    const parameters = DiscountCategoryQueryRequestDto.parse(req.query);
    const result = await this.service.getDiscountCategories(id, parameters);
    res.status(200).json(successResponse("Successfully Fetched", result));
  };

  addCategoriesToDiscount = async (req: Request, res: Response) => {
    const { id } = DiscountIdParamsDto.parse(req.params);
    const parameters = CategoriesToDiscountRequestDataDto.parse(req.body);
    const result = await this.service.addCategoriesToDiscount(id, parameters);
    res.status(200).json(successResponse("Successfully Added", result));
  };

  removeCategoriesFromDiscount = async (req: Request, res: Response) => {
    const { id } = DiscountIdParamsDto.parse(req.params);
    const parameters = CategoriesToDiscountRequestDataDto.parse(req.body);
    await this.service.removeCategoriesFromDiscount(id, parameters);
    res.status(200).json(successResponse("Successfully Removed", null));
  };
}
