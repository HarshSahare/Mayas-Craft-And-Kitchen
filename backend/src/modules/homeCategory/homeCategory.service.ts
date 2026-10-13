import {
  HomepageCategoryDataType,
  HomepageCategoryParentType,
  HomepageCategoryQueryResponseType,
} from "shared/modules/homepageCategory";
import { HomepageCategoryRepository } from "./homeCategory.repository";

export class HomepageCategoryService {
  constructor(private repository: HomepageCategoryRepository) {}

  async getHomepageCategories(
    parent: HomepageCategoryParentType,
  ): Promise<HomepageCategoryQueryResponseType> {
    return await this.repository.getHomepageCategories(parent, 10);
  }

  async updateHomepageCategories(
    parent: HomepageCategoryParentType,
    data: HomepageCategoryDataType,
  ) {
    await this.repository.updateCategory(parent, data.categories);
  }

  async clearHomepageCategories(parent: HomepageCategoryParentType) {
    return await this.repository.clearHomepage(parent);
  }
}
