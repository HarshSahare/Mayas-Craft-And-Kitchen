import { Router } from "express";
import { uploadController } from "./upload.container";
import { requireAuth, requireRole } from "../../middleware/auth.middleware";

const router = Router();

router.post(
  "/",
  requireAuth,
  requireRole("admin"),
  uploadController.createPresignedUploadUrls,
);

export default router;
