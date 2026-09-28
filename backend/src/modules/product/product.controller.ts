import { Request, Response } from "express";
import { ProductService } from "./product.service";
import { successResponse } from "../../utils/apiResponse";
import {
  ProductBasicDataDto,
  ProductCategoryRelationDataDto,
  ProductDeliveryInfoDataDto,
  ProductDetailsDataDto,
  ProductHighLightsDataDto,
  productIdParamDto,
  ProductImagesDataDto,
  ProductOptionsDataDto,
} from "shared/modules/product";

export class ProductController {
  constructor(private service: ProductService) {}

  getProductById = async (req: Request, res: Response) => {
    const parameter = productIdParamDto.parse(req.params);
    const product = await this.service.getProductById(parameter.id);
    res.status(200).json(successResponse("Product Found", product));
  };

  createProduct = async (req: Request, res: Response) => {
    const parameter = ProductBasicDataDto.parse(req.body);
    const productId = await this.service.createProduct(parameter);
    res.status(201).json(successResponse("Success", productId));
  };

  updateProduct = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductBasicDataDto.parse(req.body);
    const productId = await this.service.updateProduct(id, parameter);
    res.status(200).json(successResponse("Successfully Updated", productId));
  };

  deleteProduct = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    res
      .status(200)
      .json(
        successResponse(
          "Successfully Deleted",
          await this.service.deleteProduct(id),
        ),
      );
  };

  createImages = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductImagesDataDto.parse(req.body);
    const result = await this.service.createImages(id, parameter);
    res.status(201).json(successResponse("Successfully Created", result));
  };

  updateImages = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductImagesDataDto.parse(req.body);
    const result = await this.service.updateImages(id, parameter);
    res.status(200).json(successResponse("Successfully updated", result));
  };

  deleteImages = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const result = await this.service.deleteImages(id);
    res.status(200).json(successResponse("Successfully Deleted", result));
  };

  createHighlights = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductHighLightsDataDto.parse(req.body);
    const result = await this.service.createHighlights(id, parameter);
    res.status(201).json(successResponse("Successfully Created", result));
  };

  updateHighlights = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductHighLightsDataDto.parse(req.body);
    const result = await this.service.updateHighlights(id, parameter);
    res.status(200).json(successResponse("Successfully Updated", result));
  };

  deleteHighlights = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const result = await this.service.deleteHighlights(id);
    res.status(200).json(successResponse("Successfully Deleted", result));
  };

  createOptions = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductOptionsDataDto.parse(req.body);
    const result = await this.service.createOptions(id, parameter);
    res.status(201).json(successResponse("Successfully Created", result));
  };

  updateOptions = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductOptionsDataDto.parse(req.body);
    const result = await this.service.updateOptions(id, parameter);
    res.status(200).json(successResponse("Successfully Updated", result));
  };

  deleteOptions = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const result = await this.service.deleteOptions(id);
    res.status(200).json(successResponse("Successfully Deleted", result));
  };

  createDetails = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductDetailsDataDto.parse(req.body);
    const result = await this.service.createDetails(id, parameter);
    res.status(201).json(successResponse("Successfully Created", result));
  };

  updateDetails = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductDetailsDataDto.parse(req.body);
    const result = await this.service.updateDetails(id, parameter);
    res.status(200).json(successResponse("Successfully Updated", result));
  };

  deleteDetails = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const result = await this.service.deleteDetails(id);
    res.status(200).json(successResponse("Successfully Deleted", result));
  };

  createDeliveryInfo = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductDeliveryInfoDataDto.parse(req.body);
    const result = await this.service.createDeliveryInfo(id, parameter);
    res.status(201).json(successResponse("Successfully created", result));
  };

  updateDeliveryInfo = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductDeliveryInfoDataDto.parse(req.body);
    const result = await this.service.updateDeliveryInfo(id, parameter);
    res.status(200).json(successResponse("Successfully Updated", result));
  };

  deleteDeliveryInfo = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const result = await this.service.deleteDeliveryInfo(id);
    res.status(200).json(successResponse("Successfully Deleted", result));
  };

  addCategory = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductCategoryRelationDataDto.parse(req.body);
    const result = await this.service.addCategories(id, parameter);
    res.status(201).json(successResponse("Successfully Created", result));
  };

  updateCategory = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductCategoryRelationDataDto.parse(req.body);
    const result = await this.service.updateCategories(id, parameter);
    res.status(200).json(successResponse("Successfully Updated", result));
  };

  deleteCategory = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const result = await this.service.deleteCategories(id);
    res.status(200).json(successResponse("Successfully Deleted", result));
  };
}
