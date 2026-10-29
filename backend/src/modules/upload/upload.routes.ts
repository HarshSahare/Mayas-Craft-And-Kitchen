import { Router } from "express";
import { uploadController } from "./upload.container";
import { requireAuth, requireRole } from "../../middleware/auth.middleware";
import { UserRoles } from "../auth/user/user.type";

const router = Router();

router.post(
  "/",
  requireAuth,
  requireRole(UserRoles.ADMIN),
  uploadController.createPresignedUploadUrls,
);

export default router;
