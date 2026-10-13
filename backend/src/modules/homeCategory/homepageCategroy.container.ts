import { prisma } from "../../infrastructure/database/prisma";
import { HomepageCategoryController } from "./homeCategory.controller";
import { HomepageCategoryRepository } from "./homeCategory.repository";
import { HomepageCategoryService } from "./homeCategory.service";

const repository = new HomepageCategoryRepository(prisma);
const service = new HomepageCategoryService(repository);
export const homepageCategoryController = new HomepageCategoryController(
  service,
);
