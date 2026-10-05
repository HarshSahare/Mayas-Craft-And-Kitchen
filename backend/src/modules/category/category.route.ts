import { Router } from "express";
import { categoryController } from "./category.container";

const router = Router();

router.get("/", categoryController.getCategories);
router.post("/", categoryController.createCategory);

router.post("/:id", categoryController.updateCategory);
router.delete("/:id", categoryController.deleteCategory);

router.get("/:id/children", categoryController.getChildCategories);

router.get("/:id/products", categoryController.getCategoryProducts);
router.post("/:id/products", categoryController.addProductsToCategory);
router.delete("/:id/products", categoryController.removeProductsFromCategory);

router.get("/root-category/", categoryController.getRootCategory);

export default router;
