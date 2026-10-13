import { Router } from "express";
import { categoryController } from "./category.container";

const router = Router();

router.get("/", categoryController.getCategories);
router.post("/", categoryController.createCategory);

router.get("/:id", categoryController.getCategory);
router.post("/:id", categoryController.updateCategory);
router.delete("/:id", categoryController.deleteCategory);

router.get("/:id/children", categoryController.getChildCategories);

router.get("/:id/products", categoryController.getCategoryProducts);
router.post("/:id/products", categoryController.addProductsToCategory);
router.delete("/:id/products", categoryController.removeProductsFromCategory);

router.post("/:id/discount", categoryController.addDiscount);
router.patch("/:id/discount", categoryController.updateDiscount);
router.delete("/:id/discount", categoryController.removeDiscount);

router.post("/:id/homepage", categoryController.addToHomepage);
router.delete("/:id/homepage", categoryController.removeFromHomepage);

router.get("/root-category/", categoryController.getRootCategory);

export default router;
