import { prisma } from "../../infrastructure/database/prisma";
import { CategoryController } from "./category.controller";
import { CategoryRepository } from "./category.repository";
import { CategoryService } from "./category.service";

const categoryRepository = new CategoryRepository(prisma);
const categoryService = new CategoryService(categoryRepository);
export const categoryController = new CategoryController(categoryService);
