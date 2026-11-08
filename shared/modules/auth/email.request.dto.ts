import z from "zod";
import { zxcvbn } from "../zxcvbn";

export const passwordSchema = z
  .string()
  .min(8, { error: "Password must be at least 8 characters" })
  .max(72, { error: "Password must be at most 72 characters" })
  .superRefine((pwd, ctx) => {
    const result = zxcvbn.check(pwd);
    if (result.score < 3) {
      ctx.addIssue({
        code: "custom",
        message: result.feedback?.suggestions.join(",") ?? [
          "Password is too weak",
        ],
      });
    }
  });

export const emailSignUpRequestDataDto = z.object({
  name: z.string(),
  username: z.email().transform((data) => data.toLowerCase()),
  password: passwordSchema,
});

export type emailSignUpRequestType = z.infer<typeof emailSignUpRequestDataDto>;

export const emailLoginRequestDataDto = z.object({
  username: z.email().transform((data) => data.toLowerCase()),
  password: z.string().min(8, "Invalid Password"),
});

export type emailLoginRequestDataDto = z.infer<typeof emailLoginRequestDataDto>;

export const emailVerifyRequestDataDto = z.object({
  username: z.email().transform((data) => data.toLowerCase()),
  otp: z.string().length(6, "Invalid OTP"),
});
export type emailVerifyRequestType = z.infer<typeof emailVerifyRequestDataDto>;

export const emailLinkRequestDataDto = z.object({
  username: z.email().transform((data) => data.toLowerCase()),
});

export type emailLinkRequestType = z.infer<typeof emailLinkRequestDataDto>;

export const emailVerifyLinkRequestDataDto = z.object({
  username: z.email().transform((data) => data.toLowerCase()),
  otp: z.string().length(6, "Invalid OTP"),
});

export type emailVerifyLinkRequestType = z.infer<
  typeof emailVerifyLinkRequestDataDto
>;
