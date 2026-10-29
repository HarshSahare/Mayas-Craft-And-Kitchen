import { Router } from "express";
import { discountController } from "./discount.container";
import { requireAuth, requireRole } from "../../middleware/auth.middleware";

const router = Router();

router.get(
  "/",
  requireAuth,
  requireRole("admin"),
  discountController.getDiscounts,
);
router.post(
  "/",
  requireAuth,
  requireRole("admin"),
  discountController.createDiscount,
);

router.get(
  "/:id",
  requireAuth,
  requireRole("admin"),
  discountController.getDiscountById,
);
router.put(
  "/:id",
  requireAuth,
  requireRole("admin"),
  discountController.updateDiscount,
);
router.delete(
  "/:id",
  requireAuth,
  requireRole("admin"),
  discountController.deleteDiscount,
);

router.get(
  "/:id/products",
  requireAuth,
  requireRole("admin"),
  discountController.getDiscountProducts,
);
router.post(
  "/:id/products",
  requireAuth,
  requireRole("admin"),
  discountController.addProductsToDiscount,
);
router.delete(
  "/:id/products",
  requireAuth,
  requireRole("admin"),
  discountController.removeProductsFromDiscount,
);

router.get(
  "/:id/categories",
  requireAuth,
  requireRole("admin"),
  discountController.getDiscountCategories,
);
router.post(
  "/:id/categories",
  requireAuth,
  requireRole("admin"),
  discountController.addCategoriesToDiscount,
);
router.delete(
  "/:id/categories",
  requireAuth,
  requireRole("admin"),
  discountController.removeCategoriesFromDiscount,
);

export default router;
