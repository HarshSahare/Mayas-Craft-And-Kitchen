import { Router } from "express";
import { discountController } from "./discount.container";

const router = Router();

router.get("/", discountController.getDiscounts);
router.post("/", discountController.createDiscount);

router.get("/:id", discountController.getDiscountById);
router.put("/:id", discountController.updateDiscount);
router.delete("/:id", discountController.deleteDiscount);

router.get("/:id/products", discountController.getDiscountProducts);
router.post("/:id/products", discountController.addProductsToDiscount);
router.delete("/:id/products", discountController.removeProductsFromDiscount);

router.get("/:id/categories", discountController.getDiscountCategories);
router.post("/:id/categories", discountController.addCategoriesToDiscount);
router.delete(
  "/:id/categories",
  discountController.removeCategoriesFromDiscount,
);

export default router;
