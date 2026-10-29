import { Router } from "express";
import { productController } from "./product.container";
import {
  optionalAuth,
  requireAuth,
  requireRole,
} from "../../middleware/auth.middleware";

const router = Router();

router.get("/", optionalAuth, productController.getProducts);
router.post("/", optionalAuth, productController.createProduct);

router.get("/:id", optionalAuth, productController.getProductById);
router.patch(
  "/:id",
  requireAuth,
  requireRole("admin"),
  productController.updateProduct,
);
router.delete(
  "/:id",
  requireAuth,
  requireRole("admin"),
  productController.deleteProduct,
);

router.post(
  "/:id/images",
  requireAuth,
  requireRole("admin"),
  productController.createImages,
);
router.put(
  "/:id/images",
  requireAuth,
  requireRole("admin"),
  productController.updateImages,
);
router.delete(
  "/:id/images",
  requireAuth,
  requireRole("admin"),
  productController.deleteImages,
);

router.post(
  "/:id/highlights",
  requireAuth,
  requireRole("admin"),
  productController.createHighlights,
);
router.put(
  "/:id/highlights",
  requireAuth,
  requireRole("admin"),
  productController.updateHighlights,
);
router.delete(
  "/:id/highlights",
  requireAuth,
  requireRole("admin"),
  productController.deleteHighlights,
);

router.post(
  "/:id/options",
  requireAuth,
  requireRole("admin"),
  productController.createOptions,
);
router.put(
  "/:id/options",
  requireAuth,
  requireRole("admin"),
  productController.updateOptions,
);
router.delete(
  "/:id/options",
  requireAuth,
  requireRole("admin"),
  productController.deleteOptions,
);

router.post(
  "/:id/details",
  requireAuth,
  requireRole("admin"),
  productController.createDetails,
);
router.put(
  "/:id/details",
  requireAuth,
  requireRole("admin"),
  productController.updateDetails,
);
router.delete(
  "/:id/details",
  requireAuth,
  requireRole("admin"),
  productController.deleteDetails,
);

router.post(
  "/:id/delivery-info",
  requireAuth,
  requireRole("admin"),
  productController.createDeliveryInfo,
);
router.put(
  "/:id/delivery-info",
  requireAuth,
  requireRole("admin"),
  productController.updateDeliveryInfo,
);
router.delete(
  "/:id/delivery-info",
  requireAuth,
  requireRole("admin"),
  productController.deleteDeliveryInfo,
);

router.post(
  "/:id/categories",
  requireAuth,
  requireRole("admin"),
  productController.addCategory,
);
router.put(
  "/:id/categories",
  requireAuth,
  requireRole("admin"),
  productController.updateCategory,
);
router.delete(
  "/:id/categories",
  requireAuth,
  requireRole("admin"),
  productController.deleteCategory,
);

router.post(
  "/:id/discount",
  requireAuth,
  requireRole("admin"),
  productController.addDiscount,
);
router.put(
  "/:id/discount",
  requireAuth,
  requireRole("admin"),
  productController.updateCategory,
);
router.delete(
  "/:id/discount",
  requireAuth,
  requireRole("admin"),
  productController.removeDiscount,
);

export default router;
