import { storageService } from "../../infrastructure/storage/storage.container";
import { UploadController } from "./upload.controller";
import { UploadService } from "./upload.service";

const service = new UploadService(storageService);
export const uploadController = new UploadController(service);
