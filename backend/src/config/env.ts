import "dotenv/config";
import z from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1, "Database Url is required"),
  FRONTEND_URL: z.string().min(1, "Frontend Url is required"),
  MINIO_ENDPOINT: z.string().min(1, "MinIo or s3 link is required"),
  MINIO_ACCESS_KEY: z.string().min(1, "S3 or minIo access key is required"),
  MINIO_SECRET_KEY: z
    .string()
    .min(1, "S3 or minIo access secret key is required"),
  MINIO_BUCKET: z.string().min(1, "S3 or minIo bucked is required"),
  MINIO_REGION: z.string().min(1, "S3 or minIo region is required"),
});

export const env = envSchema.parse(process.env);
