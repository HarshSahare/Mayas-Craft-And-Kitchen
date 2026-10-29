import { Router } from "express";
import { productController } from "./product.container";
import {
  optionalAuth,
  requireAuth,
  requireRole,
} from "../../middleware/auth.middleware";
import { UserRoles } from "../auth/user/user.type";

const router = Router();

router.get("/", optionalAuth, productController.getProducts);
router.post("/", optionalAuth, productController.createProduct);

router.get("/:id", optionalAuth, productController.getProductById);
router.patch(
  "/:id",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.updateProduct,
);
router.delete(
  "/:id",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.deleteProduct,
);

router.post(
  "/:id/images",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.createImages,
);
router.put(
  "/:id/images",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.updateImages,
);
router.delete(
  "/:id/images",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.deleteImages,
);

router.post(
  "/:id/highlights",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.createHighlights,
);
router.put(
  "/:id/highlights",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.updateHighlights,
);
router.delete(
  "/:id/highlights",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.deleteHighlights,
);

router.post(
  "/:id/options",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.createOptions,
);
router.put(
  "/:id/options",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.updateOptions,
);
router.delete(
  "/:id/options",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.deleteOptions,
);

router.post(
  "/:id/details",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.createDetails,
);
router.put(
  "/:id/details",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.updateDetails,
);
router.delete(
  "/:id/details",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.deleteDetails,
);

router.post(
  "/:id/delivery-info",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.createDeliveryInfo,
);
router.put(
  "/:id/delivery-info",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.updateDeliveryInfo,
);
router.delete(
  "/:id/delivery-info",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.deleteDeliveryInfo,
);

router.post(
  "/:id/categories",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.addCategory,
);
router.put(
  "/:id/categories",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.updateCategory,
);
router.delete(
  "/:id/categories",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.deleteCategory,
);

router.post(
  "/:id/discount",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.addDiscount,
);
router.put(
  "/:id/discount",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.updateCategory,
);
router.delete(
  "/:id/discount",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  productController.removeDiscount,
);

export default router;
