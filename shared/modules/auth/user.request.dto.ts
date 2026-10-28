import z from "zod";
import { passwordSchema } from "./email.request.dto";

export const userSetPasswordRequestDataDto = z.object({
  password: passwordSchema,
});

export const userChangePasswordRequestDataDto = z.object({
  currentPassword: z.string(),
  newPassword: passwordSchema,
});

export const userPasswordResetRequestDataDto = z.object({
  provider: z.enum(["EMAIL", "MOBILE"]),
  username: z.string().min(1),
});

export const userPasswordResetTokenRequestDataDto = z.object({
  token: z.string().min(1),
  newPassword: passwordSchema,
});
