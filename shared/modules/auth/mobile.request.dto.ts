import z from "zod";
import { passwordSchema } from "./email.request.dto";
import { zMobile } from "zod-india";

export const mobileSignUpRequestDataDto = z.object({
  name: z.string(),
  mobile: zMobile(),
  password: passwordSchema,
});

export type mobileSignUpRequestType = z.infer<
  typeof mobileSignUpRequestDataDto
>;

export const mobileLoginRequestDataDto = z.object({
  mobile: zMobile(),
  password: z.string(),
});

export type mobileLoginRequestDataDto = z.infer<
  typeof mobileLoginRequestDataDto
>;

export const mobileVerifyRequestDataDto = z.object({
  mobile: zMobile(),
  otp: z.string().length(6, "Invalid OTP"),
});

export type mobileVerifyRequestType = z.infer<
  typeof mobileVerifyRequestDataDto
>;

export const mobileLinkRequestDataDto = z.object({
  mobile: zMobile(),
});

export type mobileLinkRequestType = z.infer<typeof mobileLinkRequestDataDto>;

export const mobileVerifyLinkRequestDataDto = z.object({
  mobile: zMobile(),
  otp: z.string().length(6, "Invalid OTP"),
});

export type mobileVerifyLinkRequestType = z.infer<
  typeof mobileVerifyLinkRequestDataDto
>;
