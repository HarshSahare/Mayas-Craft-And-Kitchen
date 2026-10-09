import { Router } from "express";
import { productController } from "./product.container";

const router = Router();

router.get("/", productController.getProducts);
router.post("/", productController.createProduct);

router.get("/:id", productController.getProductById);
router.patch("/:id", productController.updateProduct);
router.delete("/:id", productController.deleteProduct);

router.post("/:id/images", productController.createImages);
router.put("/:id/images", productController.updateImages);
router.delete("/:id/images", productController.deleteImages);

router.post("/:id/highlights", productController.createHighlights);
router.put("/:id/highlights", productController.updateHighlights);
router.delete("/:id/highlights", productController.deleteHighlights);

router.post("/:id/options", productController.createOptions);
router.put("/:id/options", productController.updateOptions);
router.delete("/:id/options", productController.deleteOptions);

router.post("/:id/details", productController.createDetails);
router.put("/:id/details", productController.updateDetails);
router.delete("/:id/details", productController.deleteDetails);

router.post("/:id/delivery-info", productController.createDeliveryInfo);
router.put("/:id/delivery-info", productController.updateDeliveryInfo);
router.delete("/:id/delivery-info", productController.deleteDeliveryInfo);

router.post("/:id/categories", productController.addCategory);
router.put("/:id/categories", productController.updateCategory);
router.delete("/:id/categories", productController.deleteCategory);

router.post("/:id/discount", productController.addDiscount);
router.put("/:id/discount", productController.updateCategory);
router.delete("/:id/discount", productController.removeDiscount);


export default router;
