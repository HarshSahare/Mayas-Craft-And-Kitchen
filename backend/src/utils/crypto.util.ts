import {
  createHash,
  createHmac,
  randomBytes,
  randomInt,
  timingSafeEqual,
} from "node:crypto";
import { env } from "../config/env";

export const sha256 = (v: string) =>
  createHash("sha256").update(v).digest("hex");
export const randomToken = (bytes = 32) =>
  randomBytes(bytes).toString("base64url");
export const generateOtp = () =>
  randomInt(0, 1_000_000).toString().padStart(6, "0");

export const hmacOtp = (p: {
  userId: string;
  purpose: string;
  target: string;
  otp: string;
}) =>
  createHmac("sha256", env.OTP_HMAC_SECRET)
    .update(JSON.stringify([p.userId, p.purpose, p.target, p.otp])) // JSON = no delimiter ambiguity
    .digest("hex");

export const safeEqualHex = (a: string, b: string) => {
  const x = Buffer.from(a, "hex");
  const y = Buffer.from(b, "hex");
  return x.length === y.length && timingSafeEqual(x, y);
};
