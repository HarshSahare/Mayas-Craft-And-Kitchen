import { Router } from "express";
import { userController } from "../auth.container";
import {
  requireAuth,
  requireRecentAuth,
} from "../../../middleware/auth.middleware";

const router = Router();

// Authenticated password management
router.post(
  "/password/set",
  requireAuth,
  requireRecentAuth(),
  userController.setPassword,
);

router.post(
  "/password/change",
  requireAuth,
  requireRecentAuth(),
  userController.changePassword,
);

// Public password-reset endpoints
router.post("/password/reset/request", userController.requestPasswordReset);

router.post("/password/reset/confirm", userController.resetPassword);

export default router;
