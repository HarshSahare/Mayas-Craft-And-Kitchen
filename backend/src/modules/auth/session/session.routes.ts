import { Router } from "express";
import { sessionController } from "../auth.container";
import {
  requireAllowedOrigin,
  requireAuth,
} from "../../../middleware/auth.middleware";

const router = Router();

router.get("/refresh", requireAllowedOrigin, sessionController.getAccessToken);
router.post("/refresh", requireAllowedOrigin, sessionController.refresh);

router.post("/logout", requireAllowedOrigin, sessionController.logout);

router.get("/", requireAuth, sessionController.listSessions);

router.post("/reauth", requireAuth, sessionController.reauthUsingPassword);

router.delete("/:sessionId", requireAuth, sessionController.revokeSession);

router.post("/logout-all", requireAuth, sessionController.logoutAll);

export default router;
