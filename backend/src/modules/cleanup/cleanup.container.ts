import { prisma } from "../../infrastructure/database/prisma";
import { storageService } from "../../infrastructure/storage/storage.container";
import { CleanupRepository } from "./cleanup.repository";
import { CleanupService } from "./cleanup.service";

const cleanupRepository = new CleanupRepository(prisma);
export const cleanupService = new CleanupService(
  cleanupRepository,
  storageService,
);
