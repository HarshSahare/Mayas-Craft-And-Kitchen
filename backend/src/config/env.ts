import "dotenv/config";
import z from "zod";

const envSchema = z.object({
  APP_NAME: z.string().min(1, "App name is required"),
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
  OTP_HMAC_SECRET: z.string().min(1, "Secret required for SHA526"),
  JWT_ACCESS_SECRET: z.string().min(1, "JWT Secret is required"),
  JWT_ISSUER: z.string().min(1, "JWT issuer is required"),
  JWT_AUDIENCE: z.string().min(1, "JWT audience is required"),
  ACCESS_TTL: z.string().default("10m"),
  REFRESH_TTL_MS: z
    .string()
    .transform(Number)
    .default(30 * 24 * 60 * 60 * 1000),
  REFRESH_GRACE_MS: z.string().transform(Number).default(10_000),
  OTP_TTL_MS: z
    .string()
    .transform(Number)
    .default(10 * 60_000),
  OTP_MAX_ATTEMPTS: z.string().transform(Number).default(5),
  OTP_RESEND_COOLDOWN_MS: z.string().transform(Number).default(60_000),
  RESET_TTL_MS: z
    .string()
    .transform(Number)
    .default(30 * 60_000),
  RECENT_AUTH_MS: z
    .string()
    .transform(Number)
    .default(10 * 60_000),
  refresh_token_cookie_key: z.string().default("refresh_token"),
  ALLOWED_ORIGINS: z.string(),
  RESEND_API_KEY: z.string().min(1, "Resend API key is required"),
  RESEND_FROM_EMAIL: z.email("Valid sender email is required"),
  GOOGLE_CLIENT_ID: z.string().min(1, "Google client id is required"),
  GOOGLE_CLIENT_SECRET: z.string().min(1, "Google client secret is required"),
  GOOGLE_REDIRECT_URI: z.string().min(1, "Google redirect uri is required"),
});

export const env = envSchema.parse(process.env);
