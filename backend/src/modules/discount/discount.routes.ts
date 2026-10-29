import { Router } from "express";
import { discountController } from "./discount.container";
import { requireAuth, requireRole } from "../../middleware/auth.middleware";
import { UserRoles } from "../auth/user/user.type";

const router = Router();

router.get(
  "/",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  discountController.getDiscounts,
);
router.post(
  "/",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  discountController.createDiscount,
);

router.get(
  "/:id",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  discountController.getDiscountById,
);
router.put(
  "/:id",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  discountController.updateDiscount,
);
router.delete(
  "/:id",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  discountController.deleteDiscount,
);

router.get(
  "/:id/products",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  discountController.getDiscountProducts,
);
router.post(
  "/:id/products",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  discountController.addProductsToDiscount,
);
router.delete(
  "/:id/products",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  discountController.removeProductsFromDiscount,
);

router.get(
  "/:id/categories",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  discountController.getDiscountCategories,
);
router.post(
  "/:id/categories",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  discountController.addCategoriesToDiscount,
);
router.delete(
  "/:id/categories",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  discountController.removeCategoriesFromDiscount,
);

export default router;
