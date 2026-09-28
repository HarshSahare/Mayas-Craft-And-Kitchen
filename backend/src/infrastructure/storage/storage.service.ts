import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { s3 } from "./s3";
import { env } from "../../config/env";

export class StorageService {
  async createUploadUrl(storageKey: string, contentType: string) {
    const command = new PutObjectCommand({
      Bucket: env.MINIO_BUCKET,
      Key: storageKey,
      ContentType: contentType,
    });

    return getSignedUrl(s3, command, {
      expiresIn: 300,
      signableHeaders: new Set(["content-type"]),
    });
  }

  async deleteObject(storageKey: string) {
    const command = new DeleteObjectCommand({
      Bucket: env.MINIO_BUCKET,
      Key: storageKey,
    });

    await s3.send(command);

    return storageKey;
  }
}
