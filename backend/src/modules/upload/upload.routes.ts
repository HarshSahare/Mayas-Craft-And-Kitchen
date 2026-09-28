import { Router } from "express";
import { uploadController } from "./upload.container";

const router = Router();

router.post("/", uploadController.createPresignedUploadUrls);

export default router;
