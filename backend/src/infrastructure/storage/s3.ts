import { S3Client } from "@aws-sdk/client-s3";
import { env } from "../../config/env";

export const s3 = new S3Client({
  region: env.MINIO_REGION,

  endpoint: env.MINIO_ENDPOINT,

  credentials: {
    accessKeyId: env.MINIO_ACCESS_KEY,
    secretAccessKey: env.MINIO_SECRET_KEY,
  },

  forcePathStyle: true,
});
