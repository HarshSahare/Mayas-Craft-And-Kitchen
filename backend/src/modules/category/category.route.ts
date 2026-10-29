import { Router } from "express";
import { categoryController } from "./category.container";
import { requireAuth, requireRole } from "../../middleware/auth.middleware";
import { UserRoles } from "../auth/user/user.type";

const router = Router();

router.get("/", categoryController.getCategories);
router.post("/", categoryController.createCategory);

router.get("/:id", categoryController.getCategory);
router.post("/:id", categoryController.updateCategory);
router.delete("/:id", categoryController.deleteCategory);

router.get(
  "/:id/children",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  categoryController.getChildCategories,
);

router.get("/:id/products", categoryController.getCategoryProducts);
router.post(
  "/:id/products",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  categoryController.addProductsToCategory,
);
router.delete(
  "/:id/products",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  categoryController.removeProductsFromCategory,
);

router.post(
  "/:id/discount",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  categoryController.addDiscount,
);
router.patch(
  "/:id/discount",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  categoryController.updateDiscount,
);
router.delete(
  "/:id/discount",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  categoryController.removeDiscount,
);

router.post(
  "/:id/homepage",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  categoryController.addToHomepage,
);
router.delete("/:id/homepage", categoryController.removeFromHomepage);

router.get(
  "/root-category/",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  categoryController.getRootCategory,
);

export default router;
