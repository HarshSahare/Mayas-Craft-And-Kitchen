import { Router } from "express";
import { homepageCategoryController } from "./homepageCategroy.container";

const router = Router();

router.get("/:parent", homepageCategoryController.getHomepageCategory);
router.put("/:parent", homepageCategoryController.updateHomepageCategory);
router.delete("/:parent", homepageCategoryController.clearHomepageCategory);

export default router;
