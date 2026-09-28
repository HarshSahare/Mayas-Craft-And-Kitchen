import { randomUUID } from "crypto";
import { StorageService } from "../../infrastructure/storage/storage.service";
import { UploadRepository } from "./upload.repository";
import { uploadImageData } from "./upload.types";
import { ApiError } from "../../utils/apiError";
import { ImageType } from "shared/modules/upload";

export class UploadService {
  constructor(
    private repository: UploadRepository,
    private storageService: StorageService,
  ) {}

  async createPresignedUploadUrls(data: uploadImageData) {
    const uploads = await Promise.all(
      data.images.map(async (image) => {
        const imageId = randomUUID();
        const extension = this.getImageExtension(image.contentType);
        const storageKey = `products/${data.productId}/${imageId}.original.${extension}`;

        const uploadUrl = await this.storageService.createUploadUrl(
          storageKey,
          image.contentType,
        );

        return {
          imageId,
          storageKey,
          contentType: image.contentType,
          displayOrder: image.displayOrder,
          uploadUrl,
        };
      }),
    );
    return uploads;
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
