import { StorageService } from "../../infrastructure/storage/storage.service";
import { ApiError } from "../../utils/apiError";
import {
  ImageType,
  ImageUploadDataRequestType,
  ImageUploadDataResponseType,
} from "shared/modules/upload";
import { UploadRepository } from "./upload.respository";
import { v7 as uuid7 } from "uuid";

export class UploadService {
  constructor(
    private storageService: StorageService,
    private repository: UploadRepository,
  ) {}

  async createPresignedUploadUrls(
    data: ImageUploadDataRequestType,
  ): Promise<ImageUploadDataResponseType> {
    const storageObjects = data.images.map((img) => {
      const imageId = uuid7();
      const extension = this.getImageExtension(img.contentType);
      const storageKey = `products/${data.productId}/${imageId}.original.${extension}`;

      return {
        id: imageId,
        storageKey: storageKey,
        contentType: img.contentType,
        displayOrder: img.displayOrder,
      };
    });

    await this.repository.createStorageObject(storageObjects);

    const uploads = await Promise.all(
      storageObjects.map(async (obj) => {
        const uploadUrl = await this.storageService.createUploadUrl(
          obj.storageKey,
          obj.contentType,
        );

        return {
          imageId: obj.id,
          storageKey: obj.storageKey,
          contentType: obj.contentType,
          displayOrder: obj.displayOrder,
          uploadUrl,
        };
      }),
    );
    return { urls: uploads };
  }

  getImageExtension(contentType: string): string {
    switch (contentType) {
      case ImageType.JPG:
        return "jpg";
      case ImageType.PNG:
        return "png";
      case ImageType.WEBP:
        return "webp";
      default:
        throw new ApiError("INVALID_TYPE", "Image type is not supported", 400);
    }
  }
}
