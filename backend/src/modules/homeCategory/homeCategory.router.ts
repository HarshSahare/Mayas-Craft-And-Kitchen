import { Router } from "express";
import { homepageCategoryController } from "./homepageCategroy.container";
import { requireAuth, requireRole } from "../../middleware/auth.middleware";
import { UserRoles } from "../auth/user/user.type";

const router = Router();

router.get(
  "/:parent",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  homepageCategoryController.getHomepageCategory,
);
router.put(
  "/:parent",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  homepageCategoryController.updateHomepageCategory,
);
router.delete(
  "/:parent",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  homepageCategoryController.clearHomepageCategory,
);

export default router;
