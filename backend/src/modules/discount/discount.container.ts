import { prisma } from "../../infrastructure/database/prisma";
import { DiscountController } from "./discount.controller";
import { DiscountRepository } from "./discount.repository";
import { DiscountService } from "./discount.service";

const repository = new DiscountRepository(prisma);
const service = new DiscountService(repository);
export const discountController = new DiscountController(service);
