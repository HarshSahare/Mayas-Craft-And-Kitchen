import "dotenv/config";
import z from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().min(1, "Site link is required"),
  NEXT_PUBLIC_INSTA_LINK: z.url().min(1, "Instagram Link is required"),
  NEXT_PUBLIC_MAIL: z.email().min(1, "Admin mail is required"),
  NEXT_PUBLIC_WP_LINK: z.string().min(1, "Whatsapp link is required"),
  NEXT_PUBLIC_WP_NUMBER: z.string().min(1, "Admin phone number is required"),
  NEXT_PUBLIC_API_URL: z.url().min(1, "Backend Api link is required"),
  NEXT_PUBLIC_ACCESS_TTL_MS: z.string().transform(Number),
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: z
    .string()
    .min(1, "Google CLient Id is needed for google login"),
});

export const env = envSchema.parse(process.env);
