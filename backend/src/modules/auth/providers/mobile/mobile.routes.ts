import { Router } from "express";
import { mobileController } from "../../auth.container";
import {
  requireAuth,
  requireRecentAuth,
} from "../../../../middleware/auth.middleware";

const router = Router();

router.post("/login", mobileController.login);
router.post("/signup", mobileController.signup);
router.post("/verify/signup", mobileController.verifySignup);

router.post("/link", requireAuth, requireRecentAuth(), mobileController.link);
router.post(
  "/verify/link",
  requireAuth,
  requireRecentAuth(),
  mobileController.verifyLink,
);
router.delete(
  "/unlink",
  requireAuth,
  requireRecentAuth(),
  mobileController.unlink,
);

export default router;
