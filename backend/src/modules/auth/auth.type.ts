import { VerificationPurpose } from "../../generated/prisma/enums";

export type ContactProvider = "EMAIL" | "MOBILE";

export const SIGNUP_PURPOSE = {
  EMAIL: "SIGNUP_EMAIL",
  MOBILE: "SIGNUP_MOBILE",
} as const satisfies Record<ContactProvider, VerificationPurpose>;

export const LINK_PURPOSE = {
  EMAIL: "LINK_EMAIL",
  MOBILE: "LINK_MOBILE",
} as const satisfies Record<ContactProvider, VerificationPurpose>;

export type ClientMeta = { ip: string | null; userAgent: string | null };
export type SessionTokens = {
  userId: string;
  accessToken: string;
  refreshToken: string;
  refreshExpiresAt: Date;
};
