import { PrismaClient } from "../../generated/prisma/client";
import { StorageObjectType } from "./upload.types";

export class UploadRepository {
  constructor(private prisma: PrismaClient) {}

  async createStorageObject(storageObjects: StorageObjectType[]) {
    return await this.prisma.storageObject.createMany({
      data: storageObjects.map((data) => ({
        id: data.id,
        storageKey: data.storageKey,
      })),
    });
  }
}
