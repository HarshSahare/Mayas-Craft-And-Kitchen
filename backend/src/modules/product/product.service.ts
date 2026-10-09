import { ProductRepository } from "./product.repository";
import { ApiError } from "../../utils/apiError";
import { productEntityToDto } from "./product.mapper";
import {
  ProductCategoriesRelationData,
  ProductDeliveryInfoData,
  ProductDetailData,
  ProductHighlightData,
  ProductImageData,
  ProductOptionData,
  ProductOptionValueData,
  ProductQueryCursor,
  ProductQueryCursorType,
  ProductSortByEnum,
} from "./product.types";
import {
  GetProductByIdResponseType,
  ProductBasicRequestDataType,
  ProductBasicResponseDataType,
  ProductQueryRequestType,
  ProductQueryResponseType,
} from "shared/modules/product";
import { decodeCursor, encodeCursor } from "../../utils/encodeDecodeBase64";

export class ProductService {
  constructor(private repository: ProductRepository) {}

  private createdBy = "01a1082b-522d-7689-bb67-1ca57cdcf410";

  private async productExist(id: string, isAdmin?: boolean): Promise<boolean> {
    const product_id = await this.repository.productExist(id, isAdmin);
    if (!product_id) return false;
    return true;
  }

  private async checkProductExist(productId: string, isAdmin?: boolean) {
    if (!(await this.productExist(productId, isAdmin)))
      throw new ApiError("Product Not found", "Product Not Found", 404);
  }

  private async checkDiscountExist(id: string) {
    const discount = await this.repository.getDiscountById(id);
    if (discount === null)
      throw new ApiError("DISCOUNT_NOT_FOUND", "Discount Not Found", 404);
  }

  async getProductById(id: string): Promise<GetProductByIdResponseType> {
    const product = await this.repository.getProductById(id);

    if (!product)
      throw new ApiError("PRODUCT_NOT_FOUND", "Product Not Found", 404);

    return productEntityToDto(product);
  }

  async createProduct(
    data: ProductBasicRequestDataType,
  ): Promise<ProductBasicResponseDataType> {
    const product_id = await this.repository.createProduct(
      data,
      this.createdBy,
    );
    return product_id;
  }

  async updateProduct(productId: string, data: ProductBasicRequestDataType) {
    await this.checkProductExist(productId, true);
    await this.repository.updateProduct(productId, data);
  }

  async deleteProduct(productId: string) {
    await this.checkProductExist(productId, true);
    await this.repository.deleteProduct(productId);
  }

  validateImagesData(data: ProductImageData) {
    const displayOrder = new Set();
    const storageKey = new Set();

    data.images.forEach((i) => {
      if (displayOrder.has(i.displayOrder))
        throw new ApiError(
          "REPEATED_DISPLAY_ORDER",
          "Repeated Display Order is not allowed",
          409,
        );

      if (storageKey.has(i.storageKey))
        throw new ApiError(
          "REPEATED_STORAGE_KEY_ORDER",
          "Repeated Images is not allowed",
          409,
        );

      displayOrder.add(i.displayOrder);
      storageKey.add(i.storageKey);
    });
  }

  async createImages(productId: string, data: ProductImageData) {
    await this.checkProductExist(productId, true);
    this.validateImagesData(data);
    await this.repository.createImages(productId, data);
  }

  async updateImages(productId: string, data: ProductImageData) {
    this.checkProductExist(productId, true);
    this.validateImagesData(data);
    await this.repository.updateImages(productId, data);
  }

  async deleteImages(productId: string) {
    await this.checkProductExist(productId, true);
    await this.repository.deleteImages(productId);
  }

  validateHighlights(data: ProductHighlightData) {
    const displayOrder = new Set();
    const item = new Set();

    data.highlights.forEach((h) => {
      if (displayOrder.has(h.displayOrder))
        throw new ApiError(
          "REPEATED_DISPLAY_ORDER",
          "Repeated Display Order is not allowed",
          409,
        );

      const highlightKey = `${h.label}:${h.value}`;
      if (item.has(highlightKey))
        throw new ApiError(
          "REPEATED_HIGHLIGHT",
          "Repeated highlight is not allowed",
          409,
        );

      displayOrder.add(h.displayOrder);
      item.add(highlightKey);
    });
  }

  async createHighlights(productId: string, data: ProductHighlightData) {
    await this.checkProductExist(productId, true);
    this.validateHighlights(data);
    await this.repository.createHighlights(productId, data);
  }

  async updateHighlights(productId: string, data: ProductHighlightData) {
    await this.checkProductExist(productId, true);
    this.validateHighlights(data);
    await this.repository.updateHighlights(productId, data);
  }

  async deleteHighlights(productId: string) {
    await this.checkProductExist(productId, true);
    this.repository.deleteHighlights(productId);
  }

  validateOptionValuesData(data: ProductOptionValueData[]) {
    const optionValuesOrder = new Set();

    data.forEach((v) => {
      if (optionValuesOrder.has(v.displayOrder))
        throw new ApiError(
          "REPEATED_DISPLAY_ORDER",
          "Repeated Display Order on option values are not allowed",
          409,
        );

      optionValuesOrder.add(v.displayOrder);
    });
  }

  validateOptionsData(data: ProductOptionData) {
    const displayOrder = new Set();

    data.options.forEach((o) => {
      if (displayOrder.has(o.displayOrder))
        throw new ApiError(
          "REPEATED_DISPLAY_ORDER",
          "Repeated Display Order on options are not allowed",
          409,
        );

      this.validateOptionValuesData(o.values);
      displayOrder.add(o.displayOrder);
    });
  }

  async createOptions(productId: string, data: ProductOptionData) {
    await this.checkProductExist(productId, true);
    this.validateOptionsData(data);
    await this.repository.createOptions(productId, data);
  }

  async updateOptions(productId: string, data: ProductOptionData) {
    await this.checkProductExist(productId, true);
    this.validateOptionsData(data);
    await this.repository.updateOptions(productId, data);
  }

  async deleteOptions(productId: string) {
    await this.checkProductExist(productId, true);
    this.repository.deleteOptions(productId);
  }

  validateDetailsData(data: ProductDetailData) {
    const displayOrder = new Set();

    data.details.forEach((d) => {
      if (displayOrder.has(d.displayOrder))
        throw new ApiError(
          "REPEATED_DISPLAY_ORDER",
          "Repeated Display Order is not allowed",
          409,
        );

      displayOrder.add(d.displayOrder);
    });
  }

  async createDetails(productId: string, data: ProductDetailData) {
    await this.checkProductExist(productId, true);
    this.validateDetailsData(data);
    await this.repository.createDetails(productId, data);
  }

  async updateDetails(productId: string, data: ProductDetailData) {
    await this.checkProductExist(productId, true);
    this.validateDetailsData(data);
    await this.repository.updateDetails(productId, data);
  }

  async deleteDetails(productId: string) {
    await this.checkProductExist(productId, true);
    await this.repository.deleteDetails(productId);
  }

  async createDeliveryInfo(productId: string, data: ProductDeliveryInfoData) {
    await this.checkProductExist(productId, true);
    await this.repository.createDeliveryInfo(productId, data);
  }

  async updateDeliveryInfo(productId: string, data: ProductDeliveryInfoData) {
    await this.checkProductExist(productId, true);
    await this.repository.updateDeliveryInfo(productId, data);
  }

  async deleteDeliveryInfo(productId: string) {
    await this.checkProductExist(productId, true);
    await this.repository.deleteDeliveryInfo(productId);
  }

  async categoriesExist(data: string[]) {
    const categoriesId = await this.repository.categoriesExist(data);
    return data.length === categoriesId.length;
  }

  validateCategoriesData(data: ProductCategoriesRelationData) {
    const ids = new Set();

    data.categoryIds.forEach((i) => {
      if (ids.has(i))
        throw new ApiError(
          "REPEATED_CATEGORY_IDS",
          "Repeated category ids",
          409,
        );

      ids.add(i);
    });
  }

  async checkCategoriesExist(data: string[]) {
    if (!(await this.categoriesExist(data)))
      throw new ApiError("CATEGORY_NOT_FOUND", "Category not found", 404);
  }

  async addCategories(productId: string, data: ProductCategoriesRelationData) {
    await this.checkProductExist(productId, true);
    this.validateCategoriesData(data);
    await this.checkCategoriesExist(data.categoryIds);
    await this.repository.addCategories(productId, data, this.createdBy);
  }

  async updateCategories(
    productId: string,
    data: ProductCategoriesRelationData,
  ) {
    await this.checkProductExist(productId, true);
    this.validateCategoriesData(data);
    await this.checkCategoriesExist(data.categoryIds);
    await this.repository.updateCategories(productId, data, this.createdBy);
  }

  async deleteCategories(productId: string) {
    await this.checkProductExist(productId, true);
    await this.repository.deleteCategories(productId);
  }

  async getProducts(
    data: ProductQueryRequestType,
  ): Promise<ProductQueryResponseType> {
    const cursor = decodeCursor(data.cursor, ProductQueryCursor);

    const result = await this.repository.getProducts(
      data.sortBy as ProductSortByEnum,
      data.sortOrder,
      data.limit + 1,
      cursor,
      data.productTitle,
      data.startPrice,
      data.endPrice,
      data.rating,
    );

    const hasMore = result.length > data.limit;
    const products = result.slice(0, data.limit).map((p) => {
      let newPrice: undefined | number = undefined;

      if (p.discount !== null) {
        if (p.discount.type === "FIXED") newPrice = p.price - p.discount.value;
        else
          newPrice = p.price - Math.round((p.discount.value / 100) * p.price);
      }

      return {
        id: p.id,
        title: p.title,
        newPrice: newPrice,
        description: p.description,
        openGraphImageKey: p.openGraphImageKey,
        price: p.price,
        likeCount: p.likeCount,
        soldCount: p.soldCount,
        ratingAvg: p.ratingAvg,
        ratingCount: p.ratingCount,
      };
    });
    const lastProduct = result[result.length - 1];
    const nextCursor =
      hasMore && lastProduct
        ? encodeCursor<ProductQueryCursorType>({
            id: lastProduct.id,
            title: lastProduct.title,
            price: lastProduct.price,
            likeCount: lastProduct.likeCount,
            soldCount: lastProduct.soldCount,
            ratingAvg: lastProduct.ratingAvg,
            createdAt: lastProduct.createdAt.toISOString(),
          })
        : null;

    return {
      hasMore,
      products,
      nextCursor,
    };
  }

  async addToDiscount(productId: string, discountId: string) {
    await this.checkDiscountExist(discountId);
    const discount = await this.repository.addDiscount(productId, discountId);
    if (discount.length === 0)
      throw new ApiError(
        "ERROR_WHILE_ADDING",
        "Make sure that discount and product exist and the product does not have a discount already",
        400,
      );
  }

  async updateDiscount(productId: string, discountId: string) {
    await this.checkDiscountExist(productId);
    const discount = await this.repository.updateDiscount(
      productId,
      discountId,
    );
    if (discount.length === 0)
      throw new ApiError(
        "ERROR_WHILE_UPDATING",
        "Make sure that discount and product exist and the product does not have a discount already",
        400,
      );
  }

  async removeDiscount(productId: string) {
    await this.checkDiscountExist(productId);
    const discount = await this.repository.removeDiscount(productId);
    if (discount.length === 0)
      throw new ApiError(
        "ERROR_WHILE_REMOVING",
        "Make sure that product exist",
        400,
      );
  }

 
}
