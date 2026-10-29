import { Router } from "express";
import { homepageCategoryController } from "./homepageCategroy.container";
import { requireAuth, requireRole } from "../../middleware/auth.middleware";

const router = Router();

router.get(
  "/:parent",
  requireAuth,
  requireRole("admin"),
  homepageCategoryController.getHomepageCategory,
);
router.put(
  "/:parent",
  requireAuth,
  requireRole("admin"),
  homepageCategoryController.updateHomepageCategory,
);
router.delete(
  "/:parent",
  requireAuth,
  requireRole("admin"),
  homepageCategoryController.clearHomepageCategory,
);

export default router;
