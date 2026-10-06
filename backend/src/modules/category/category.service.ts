import {
  CategoryDataRequestType,
  CategoryDataResponseType,
  CategoryProductDataType,
  CategoryProductQueryRequestType,
  CategoryProductQueryResponseType,
  CategoryQueryRequestType,
  CategoryQueryResponseType,
} from "shared/modules/category";
import { ApiError } from "../../utils/apiError";
import { CategoryRepository } from "./category.repository";
import {
  CategoryCursorSchema,
  CategoryProductCursorSchema,
} from "./category.type";
import { decodeCursor, encodeCursor } from "../../utils/encodeDecodeBase64";
import { ProductSortByEnum } from "../product/product.types";

export class CategoryService {
  constructor(private repo: CategoryRepository) {}

  private createdBy = "01a1082b-522d-7689-bb67-1ca57cdcf410";

  private async checkCategoryExist(id: string) {
    const cat = await this.repo.categoryExist(id);
    if (cat?.deletedAt !== null)
      throw new ApiError("CATEGORY_NOT_FOUND", "Category not found", 404);
  }

  private async checkProductsExist(ids: string[], isAdmin?: boolean) {
    const uniqueIds = [...new Set(ids)];

    if (uniqueIds.length !== ids.length) {
      throw new ApiError(
        "DUPLICATE_PRODUCT_IDS",
        "Duplicate product IDs are not allowed",
        400,
      );
    }

    const products = await this.repo.getProducts(ids, isAdmin);
    if (products.length !== ids.length)
      throw new ApiError("PRODUCT_NOT_FOUND", "Product not found", 404);
  }

  async createCategory(
    data: CategoryDataRequestType,
  ): Promise<CategoryDataResponseType> {
    return await this.repo.createCategory(
      data.name,
      this.createdBy,
      data.parentId,
    );
  }

  async updateCategory(id: string, data: CategoryDataRequestType) {
    await this.checkCategoryExist(id);
    const updatedBy = "01a1082b-522d-7689-bb67-1ca57cdcf410";
    await this.repo.updateCategory(id, data.name, updatedBy, data.parentId);
  }

  async deleteCategory(id: string) {
    await this.checkCategoryExist(id);
    await this.repo.deleteCategory(id);
  }

  async getCategoryProducts(
    categoryId: string,
    data: CategoryProductQueryRequestType,
  ): Promise<CategoryProductQueryResponseType> {
    await this.checkCategoryExist(categoryId);
    const cursor = decodeCursor(data.cursor, CategoryProductCursorSchema);
    const result = await this.repo.getCategoryProducts(
      categoryId,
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
    const products = result.slice(0, data.limit);
    const lastProduct = products[products.length - 1];

    const nextCursor =
      hasMore && lastProduct
        ? encodeCursor({
            id: lastProduct.product.id,
            title: lastProduct.product.title,
            price: lastProduct.product.price,
            likeCount: lastProduct.product.likeCount,
            soldCount: lastProduct.product.soldCount,
            ratingAvg: lastProduct.product.ratingAvg,
            createdAt: lastProduct.createdAt,
          })
        : null;

    return {
      hasMore,
      products: products.map((p) => ({
        id: p.product.id,
        title: p.product.title,
        description: p.product.description,
        price: p.product.price,
        openGraphImageKey: p.product.openGraphImageKey,
        likeCount: p.product.likeCount,
        soldCount: p.product.soldCount,
        ratingAvg: p.product.ratingAvg,
        ratingCount: p.product.ratingCount,
      })),
      nextCursor,
    };
  }

  async addProductsToCategory(id: string, data: CategoryProductDataType) {
    await this.checkProductsExist(data.productIds, true);
    await this.repo.addProductsToCategory(id, data.productIds, this.createdBy);
  }

  async removeProductsFromCategory(id: string, data: CategoryProductDataType) {
    await this.checkProductsExist(data.productIds, true);
    await this.repo.removeProductsFromCategory(id, data.productIds);
  }

  async getCategories(
    data: CategoryQueryRequestType,
  ): Promise<CategoryQueryResponseType> {
    const cursor = decodeCursor(data.cursor, CategoryCursorSchema);
    const items = await this.repo.getCategories(
      data.limit + 1,
      data.sortBy,
      data.sortOrder,
      cursor,
      data.categoryName,
    );

    const hasMore = items.length > data.limit;
    const categories = items.slice(0, data.limit);
    const lastCategory = categories[categories.length - 1];

    const nextCursor =
      hasMore && lastCategory
        ? encodeCursor({
            id: lastCategory.id,
            name: lastCategory.name,
            createdAt: lastCategory.createdAt.toISOString(),
          })
        : null;

    return {
      hasMore,
      categories: categories.map((c) => ({ id: c.id, name: c.name })),
      nextCursor,
    };
  }

  async getChildCategories(
    categoryId: string,
    data: CategoryQueryRequestType,
  ): Promise<CategoryQueryResponseType> {
    const cursor = decodeCursor(data.cursor, CategoryCursorSchema);
    const items = await this.repo.getCategories(
      data.limit + 1,
      data.sortBy,
      data.sortOrder,
      cursor,
      data.categoryName,
      categoryId,
    );

    const hasMore = items.length > data.limit;
    const categories = items.slice(0, data.limit);

    const lastCategory = categories[categories.length - 1];

    const nextCursor =
      hasMore && lastCategory
        ? encodeCursor({
            id: lastCategory.id,
            name: lastCategory.name,
            createdAt: lastCategory.createdAt.toISOString(),
          })
        : null;

    return {
      hasMore,
      categories: categories.map((c) => ({ id: c.id, name: c.name })),
      nextCursor,
    };
  }

  async getRootCategory(): Promise<CategoryQueryResponseType> {
    const categories = await this.repo.getRootCategory();

    return {
      hasMore: false,
      categories,
      nextCursor: null,
    };
  }
}
