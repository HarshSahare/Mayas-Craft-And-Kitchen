import { prisma } from "../../infrastructure/database/prisma";
import { storageService } from "../../infrastructure/storage/storage.container";
import { UploadController } from "./upload.controller";
import { UploadRepository } from "./upload.respository";
import { UploadService } from "./upload.service";

const repository = new UploadRepository(prisma);
const service = new UploadService(storageService, repository);
export const uploadController = new UploadController(service);
