import { prisma } from "../../infrastructure/database/prisma";
import { ProductController } from "./product.controller";
import { ProductRepository } from "./product.repository";
import { ProductService } from "./product.service";

const repository = new ProductRepository(prisma);
const service = new ProductService(repository);
export const productController = new ProductController(service);
