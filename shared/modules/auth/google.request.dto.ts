import { z } from "zod";

// Frontend does the Authorization Code + PKCE flow and posts the result here.
// (Move this to your `shared/modules/auth` package next to the email/mobile DTOs.)
export const googleCodeRequestDataDto = z.object({
  code: z.string().min(1, "Authorization code is required"),
  codeVerifier: z.string().min(43).max(128),
});

export type GoogleCodeInput = z.infer<typeof googleCodeRequestDataDto>;
