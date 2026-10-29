import { Request, Response } from "express";
import { ProductService } from "./product.service";
import { successResponse } from "../../utils/apiResponse";
import {
  ProductBasicRequestDataDto,
  ProductCategoryRelationRequestDataDto,
  ProductDeliveryInfoRequestDataDto,
  ProductDetailsRequestDataDto,
  ProductDiscountRequestDataDto,
  ProductHighLightsDataRequestDto,
  productIdParamDto,
  ProductImagesRequestDataDto,
  ProductOptionsRequestDataDto,
  ProductQueryRequestDto,
} from "shared/modules/product";
import { ApiError } from "../../utils/apiError";
import { UserRoles } from "../auth/user/user.type";

export class ProductController {
  constructor(private service: ProductService) {}

  private requireAuth = (req: Request) => {
    if (!req.auth) {
      throw new ApiError("UNAUTHORIZED", "Authentication required", 401);
    }
    return req.auth;
  };

  isAdmin = (req: Request) => {
    return req.auth?.role == UserRoles.ADMIN;
  };

  getProducts = async (req: Request, res: Response) => {
    const parameter = ProductQueryRequestDto.parse(req.query);
    const isAdmin = this.isAdmin(req);
    if (parameter.status !== "ACTIVE") {
      if (!req.auth) {
        throw new ApiError("UNAUTHORIZED", "Authentication required", 401);
      }
      if (!isAdmin) {
        throw new ApiError("FORBIDDEN", "Insufficient permissions", 403);
      }
    }
    const result = await this.service.getProducts(parameter, isAdmin);
    res.status(200).json(successResponse("Successfully Fetched", result));
  };

  getProductById = async (req: Request, res: Response) => {
    const isAdmin = this.isAdmin(req);
    const parameter = productIdParamDto.parse(req.params);
    const product = await this.service.getProductById(parameter.id, isAdmin);
    res.status(200).json(successResponse("Product Found", product));
  };

  createProduct = async (req: Request, res: Response) => {
    const auth = this.requireAuth(req);
    const parameter = ProductBasicRequestDataDto.parse(req.body);
    const productId = await this.service.createProduct(auth.userId, parameter);
    res.status(201).json(successResponse("Success", productId));
  };

  updateProduct = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductBasicRequestDataDto.parse(req.body);
    await this.service.updateProduct(id, parameter);
    res.status(200).json(successResponse("Successfully Updated", null));
  };

  deleteProduct = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    await this.service.deleteProduct(id);
    res.status(200).json(successResponse("Successfully Deleted", null));
  };

  createImages = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductImagesRequestDataDto.parse(req.body);
    await this.service.createImages(id, parameter);
    res.status(201).json(successResponse("Successfully Created", null));
  };

  updateImages = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductImagesRequestDataDto.parse(req.body);
    await this.service.updateImages(id, parameter);
    res.status(200).json(successResponse("Successfully updated", null));
  };

  deleteImages = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    await this.service.deleteImages(id);
    res.status(200).json(successResponse("Successfully Deleted", null));
  };

  createHighlights = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductHighLightsDataRequestDto.parse(req.body);
    await this.service.createHighlights(id, parameter);
    res.status(201).json(successResponse("Successfully Created", null));
  };

  updateHighlights = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductHighLightsDataRequestDto.parse(req.body);
    await this.service.updateHighlights(id, parameter);
    res.status(200).json(successResponse("Successfully Updated", null));
  };

  deleteHighlights = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    await this.service.deleteHighlights(id);
    res.status(200).json(successResponse("Successfully Deleted", null));
  };

  createOptions = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductOptionsRequestDataDto.parse(req.body);
    await this.service.createOptions(id, parameter);
    res.status(201).json(successResponse("Successfully Created", null));
  };

  updateOptions = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductOptionsRequestDataDto.parse(req.body);
    await this.service.updateOptions(id, parameter);
    res.status(200).json(successResponse("Successfully Updated", null));
  };

  deleteOptions = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    await this.service.deleteOptions(id);
    res.status(200).json(successResponse("Successfully Deleted", null));
  };

  createDetails = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductDetailsRequestDataDto.parse(req.body);
    await this.service.createDetails(id, parameter);
    res.status(201).json(successResponse("Successfully Created", null));
  };

  updateDetails = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductDetailsRequestDataDto.parse(req.body);
    await this.service.updateDetails(id, parameter);
    res.status(200).json(successResponse("Successfully Updated", null));
  };

  deleteDetails = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    await this.service.deleteDetails(id);
    res.status(200).json(successResponse("Successfully Deleted", null));
  };

  createDeliveryInfo = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductDeliveryInfoRequestDataDto.parse(req.body);
    await this.service.createDeliveryInfo(id, parameter);
    res.status(201).json(successResponse("Successfully created", null));
  };

  updateDeliveryInfo = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductDeliveryInfoRequestDataDto.parse(req.body);
    await this.service.updateDeliveryInfo(id, parameter);
    res.status(200).json(successResponse("Successfully Updated", null));
  };

  deleteDeliveryInfo = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    await this.service.deleteDeliveryInfo(id);
    res.status(200).json(successResponse("Successfully Deleted", null));
  };

  addCategory = async (req: Request, res: Response) => {
    const auth = this.requireAuth(req);
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductCategoryRelationRequestDataDto.parse(req.body);
    await this.service.addCategories(auth.userId, id, parameter);
    res.status(201).json(successResponse("Successfully Created", null));
  };

  updateCategory = async (req: Request, res: Response) => {
    const auth = this.requireAuth(req);
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductCategoryRelationRequestDataDto.parse(req.body);
    await this.service.updateCategories(auth.userId, id, parameter);
    res.status(200).json(successResponse("Successfully Updated", null));
  };

  deleteCategory = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    await this.service.deleteCategories(id);
    res.status(200).json(successResponse("Successfully Deleted", null));
  };

  addDiscount = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductDiscountRequestDataDto.parse(req.body);
    await this.service.addToDiscount(id, parameter.discountId);
    res.status(200).json(successResponse("Successfully Added", null));
  };

  updateDiscount = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    const parameter = ProductDiscountRequestDataDto.parse(req.body);
    await this.service.updateDiscount(id, parameter.discountId);
    res.status(200).json(successResponse("Successfully Updated", null));
  };

  removeDiscount = async (req: Request, res: Response) => {
    const { id } = productIdParamDto.parse(req.params);
    await this.service.removeDiscount(id);
    res.status(200).json(successResponse("Successfully Removed", null));
  };
}
