import { Router } from "express";
import { categoryController } from "./category.container";
import { requireAuth, requireRole } from "../../middleware/auth.middleware";

const router = Router();

router.get("/", categoryController.getCategories);
router.post("/", categoryController.createCategory);

router.get("/:id", categoryController.getCategory);
router.post("/:id", categoryController.updateCategory);
router.delete("/:id", categoryController.deleteCategory);

router.get(
  "/:id/children",
  requireAuth,
  requireRole("admin"),
  categoryController.getChildCategories,
);

router.get("/:id/products", categoryController.getCategoryProducts);
router.post(
  "/:id/products",
  requireAuth,
  requireRole("admin"),
  categoryController.addProductsToCategory,
);
router.delete(
  "/:id/products",
  requireAuth,
  requireRole("admin"),
  categoryController.removeProductsFromCategory,
);

router.post(
  "/:id/discount",
  requireAuth,
  requireRole("admin"),
  categoryController.addDiscount,
);
router.patch(
  "/:id/discount",
  requireAuth,
  requireRole("admin"),
  categoryController.updateDiscount,
);
router.delete(
  "/:id/discount",
  requireAuth,
  requireRole("admin"),
  categoryController.removeDiscount,
);

router.post(
  "/:id/homepage",
  requireAuth,
  requireRole("admin"),
  categoryController.addToHomepage,
);
router.delete("/:id/homepage", categoryController.removeFromHomepage);

router.get(
  "/root-category/",
  requireAuth,
  requireRole("admin"),
  categoryController.getRootCategory,
);

export default router;
