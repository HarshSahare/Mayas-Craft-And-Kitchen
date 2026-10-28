import { Router } from "express";
import { emailController } from "../../auth.container";
import {
  requireAuth,
  requireRecentAuth,
} from "../../../../middleware/auth.middleware";

const router = Router();

router.post("/login", emailController.login);
router.post("/signup", emailController.signup);
router.post("/verify/signup", emailController.verifySignup);

router.post("/link", requireAuth, requireRecentAuth(), emailController.link);
router.post(
  "/verify/link",
  requireAuth,
  requireRecentAuth(),
  emailController.verifyLink,
);
router.delete(
  "/unlink",
  requireAuth,
  requireRecentAuth(),
  emailController.unlink,
);

export default router;
