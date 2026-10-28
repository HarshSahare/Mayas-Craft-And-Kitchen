import { Router } from "express";
import { googleController } from "../../auth.container";
import {
  requireAuth,
  requireRecentAuth,
} from "../../../../middleware/auth.middleware";

const router = Router();

router.post("/login", googleController.login); // login + signup

router.post("/link", requireAuth, googleController.link);
router.delete(
  "/unlink",
  requireAuth,
  requireRecentAuth(),
  googleController.unlink,
);

// Must NOT require recent auth: its whole job is to refresh it
router.post("/reauth", requireAuth, googleController.reauth);

export default router;
