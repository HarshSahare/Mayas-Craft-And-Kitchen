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
import {
  decodeCategoryCursor,
  encodeCategoryCursor,
} from "../../utils/encodeDecodeBase64";

export class CategoryService {
  constructor(private repo: CategoryRepository) {}

  private async checkCategoryExist(id: string) {
    const cat = await this.repo.categoryExist(id);
    if (cat?.deletedAt !== null)
      throw new ApiError("CATEGORY_NOT_FOUND", "Category not found", 404);
  }

  private async checkProductsExist(ids: string[]) {
    const uniqueIds = [...new Set(ids)];

    if (uniqueIds.length !== ids.length) {
      throw new ApiError(
        "DUPLICATE_PRODUCT_IDS",
        "Duplicate product IDs are not allowed",
        400,
      );
    }

    const products = await this.repo.getProducts(ids);
    if (products.length !== ids.length)
      throw new ApiError("PRODUCT_NOT_FOUND", "Product not found", 404);
  }

  async createCategory(
    data: CategoryDataRequestType,
  ): Promise<CategoryDataResponseType> {
    const createdBy = "01a1082b-522d-7689-bb67-1ca57cdcf410";
    return await this.repo.createCategory(data.name, createdBy, data.parentId);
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
    const cursor = decodeCategoryCursor(
      data.cursor,
      CategoryProductCursorSchema,
    );
    const result = await this.repo.getCategoryProducts(
      categoryId,
      data.sortBy,
      data.sortOrder,
      data.limit + 1,
      cursor,
      data.productTitle,
    );

    const hasMore = result.length > data.limit;
    const products = result.slice(0, data.limit);
    const lastProduct = products[products.length - 1];

    const nextCursor =
      hasMore && lastProduct
        ? encodeCategoryCursor({
            id: lastProduct.product.id,
            title: lastProduct.product.title,
            price: lastProduct.product.price,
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
      })),
      nextCursor,
    };
  }

  async addProductsToCategory(id: string, data: CategoryProductDataType) {
    await this.checkProductsExist(data.productIds);
    const createdBy = "01a1082b-522d-7689-bb67-1ca57cdcf410";
    await this.repo.addProductsToCategory(id, data.productIds, createdBy);
  }

  async removeProductsFromCategory(id: string, data: CategoryProductDataType) {
    await this.checkProductsExist(data.productIds);
    await this.repo.removeProductsFromCategory(id, data.productIds);
  }

  async getCategories(
    data: CategoryQueryRequestType,
  ): Promise<CategoryQueryResponseType> {
    const cursor = decodeCategoryCursor(data.cursor, CategoryCursorSchema);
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
        ? encodeCategoryCursor({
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
    const cursor = decodeCategoryCursor(data.cursor, CategoryCursorSchema);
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
        ? encodeCategoryCursor({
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
