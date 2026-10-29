import {
  CategoriesToDiscountRequestDataType,
  CategoriesToDiscountResponseDataType,
  DetailedDiscountDataResponseType,
  DiscountCategoryQueryRequestType,
  DiscountDataRequestType,
  DiscountProductQueryRequestType,
  DiscountProductQueryResponseType,
  DiscountQueryRequestType,
  DiscountQueryResponseType,
  ProductsToDiscountRequestDataType,
  ProductsToDiscountResponseDataType,
} from "shared/modules/discount";
import { ApiError } from "../../utils/apiError";
import { DiscountRepository } from "./discount.repository";
import { decodeCursor, encodeCursor } from "../../utils/encodeDecodeBase64";
import {
  DiscountCategoryCursor,
  DiscountCursor,
  DiscountProductCursor,
} from "./discount.types";

export class DiscountService {
  constructor(private repository: DiscountRepository) {}

  private async checkProductsExists(productIds: string[]) {
    const productSet = new Set(productIds);

    if (productSet.size !== productIds.length) {
      throw new ApiError("DUPLICATE_IDS", "Duplicate product id", 409);
    }

    const product = await this.repository.productsExists(productIds);
    if (product.length !== productIds.length)
      throw new ApiError("INVALID_PRODUCT_ID", "Invalid product id", 404);
  }

  private async checkCategoriesExist(categoryIds: string[]) {
    const categorySet = new Set(categoryIds);

    if (categorySet.size !== categoryIds.length) {
      throw new ApiError("DUPLICATE_IDS", "Duplicate category id", 409);
    }

    const categories = await this.repository.categoriesExists(categoryIds);
    if (categories.length !== categoryIds.length)
      throw new ApiError("INVALID_CATEGORY_ID", "Invalid category id", 404);
  }

  private async checkDiscountExists(id: string) {
    const discount = await this.repository.discountExists(id);

    if (discount === null)
      throw new ApiError("INVALID_DISCOUNT_ID", "Invalid Discount Id", 409);
  }

  async getDiscounts(
    data: DiscountQueryRequestType,
  ): Promise<DiscountQueryResponseType> {
    const cursor = decodeCursor(data.cursor, DiscountCursor);
    const result = await this.repository.getDiscounts(
      data.sortBy,
      data.status,
      data.sortOrder,
      cursor,
      data.limit + 1,
      data.value,
    );
    const hasMore = result.length > data.limit;
    const discounts = result.slice(0, data.limit);
    const lastDiscount = discounts[discounts.length - 1];
    const nextCursor =
      hasMore && lastDiscount
        ? encodeCursor({
            id: lastDiscount.id,
            name: lastDiscount.name,
            value: lastDiscount.value,
            createdAt: lastDiscount.createdAt,
            endDate: lastDiscount.endDate,
          })
        : null;

    return {
      hasMore,
      discounts,
      nextCursor,
    };
  }

  async getDiscountById(id: string): Promise<DetailedDiscountDataResponseType> {
    const discount = await this.repository.getDiscountById(id);
    if (discount === null)
      throw new ApiError("INVALID_DISCOUNT_ID", "Invalid Discount Id", 404);

    return discount;
  }

  async createDiscount(data: DiscountDataRequestType): Promise<{ id: string }> {
    return await this.repository.createDiscount(
      data.name,
      data.type,
      data.value,
      data.startDate,
      data.endDate,
    );
  }

  async updateDiscount(id: string, data: DiscountDataRequestType) {
    await this.checkDiscountExists(id);
    await this.repository.updateDiscount(
      id,
      data.name,
      data.type,
      data.value,
      data.startDate,
      data.endDate,
    );
  }

  async deleteDiscount(id: string) {
    await this.checkDiscountExists(id);
    await this.repository.deleteDiscount(id);
  }

  async getDiscountProducts(
    id: string,
    data: DiscountProductQueryRequestType,
  ): Promise<DiscountProductQueryResponseType> {
    const cursor = decodeCursor(data.cursor, DiscountProductCursor);
    const result = await this.repository.getDiscountProducts(
      id,
      data.sortBy,
      data.sortOrder,
      cursor,
      data.limit + 1,
      data.title,
    );

    if (result === null) {
      throw new ApiError("INVALID_DISCOUNT_ID", "Invalid Discount Id", 409);
    }

    const hasMore = result.products.length > data.limit;
    const products = result.products.slice(0, data.limit);
    const lastProduct = products[products.length - 1];
    const nextCursor =
      hasMore && lastProduct
        ? encodeCursor({
            id: lastProduct.id,
            title: lastProduct.title,
            createdAt: lastProduct.createdAt,
          })
        : null;

    return {
      hasMore,
      products,
      nextCursor,
    };
  }

  async addProductsToDiscount(
    id: string,
    data: ProductsToDiscountRequestDataType,
  ): Promise<ProductsToDiscountResponseDataType> {
    await this.checkDiscountExists(id);
    await this.checkProductsExists(data.productIds);
    const updatedProductIds = new Set(
      (await this.repository.addProductsToDiscount(id, data.productIds)).map(
        (p) => p.id,
      ),
    );

    return {
      conflictIds: data.productIds.filter((id) => !updatedProductIds.has(id)),
    };
  }

  async removeProductsFromDiscount(
    id: string,
    data: ProductsToDiscountRequestDataType,
  ) {
    await this.checkDiscountExists(id);
    await this.checkProductsExists(data.productIds);
    await this.repository.removeProductsFromDiscount(id, data.productIds);
  }

  async getDiscountCategories(
    id: string,
    data: DiscountCategoryQueryRequestType,
  ) {
    const cursor = decodeCursor(data.cursor, DiscountCategoryCursor);
    const result = await this.repository.getDiscountCategories(
      id,
      data.sortBy,
      data.sortOrder,
      cursor,
      data.limit + 1,
      data.name,
    );

    if (result === null) {
      throw new ApiError("INVALID_DISCOUNT_ID", "Invalid Discount Id", 409);
    }

    const hasMore = result.categories.length > data.limit;
    const categories = result.categories.slice(0, data.limit);
    const lastCategories = categories[categories.length - 1];
    const nextCursor =
      hasMore && lastCategories
        ? encodeCursor({
            id: lastCategories.id,
            name: lastCategories.name,
            createdAt: lastCategories.createdAt,
          })
        : null;

    return {
      hasMore,
      categories,
      nextCursor,
    };
  }

  async addCategoriesToDiscount(
    id: string,
    data: CategoriesToDiscountRequestDataType,
  ): Promise<CategoriesToDiscountResponseDataType> {
    await this.checkDiscountExists(id);
    await this.checkCategoriesExist(data.categoryIds);
    const updatedCategories = new Set(
      (await this.repository.addCategoriesToDiscount(id, data.categoryIds)).map(
        (c) => c.id,
      ),
    );
    return {
      conflictIds: data.categoryIds.filter((id) => !updatedCategories.has(id)),
    };
  }

  async removeCategoriesFromDiscount(
    id: string,
    data: CategoriesToDiscountRequestDataType,
  ) {
    await this.checkDiscountExists(id);
    await this.checkCategoriesExist(data.categoryIds);
    await this.repository.removeCategoriesFromDiscount(id, data.categoryIds);
  }
}
