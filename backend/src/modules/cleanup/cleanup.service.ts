import { StorageService } from "../../infrastructure/storage/storage.service";
import { ApiError } from "../../utils/apiError";
import { CleanupRepository } from "./cleanup.repository";

export class CleanupService {
  constructor(
    private repository: CleanupRepository,
    private storageService: StorageService,
  ) {}

  async permanentlyDeleteExpiredImages() {
    const cutOfDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const storageKeys = (
      await this.repository.getDeletedProductImages(cutOfDate)
    ).map((k) => k.storageKey);

    try {
      const deletedStorageKeys = await Promise.all(
        storageKeys.map(
          async (key) => await this.storageService.deleteObject(key),
        ),
      );
      return await this.repository.deleteProductImages(deletedStorageKeys);
    } catch (e) {
      throw new ApiError(
        "ERROR_OCCURRED_WHILE_DELETING_PRODUCT_IMAGE",
        "Error occurred while deleting product image",
        400,
      );
    }
  }
}
