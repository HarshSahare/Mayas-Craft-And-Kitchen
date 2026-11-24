import { env } from "../../../config/env";
import { VerificationPurpose } from "../../../generated/prisma/client";
import { ResendService } from "../../../infrastructure/email/resend.service";
import { ContactProvider } from "../auth.type";
import { AuthNotifier } from "./authNotifier";
import { optEmailTemplate } from "./optEmail.template";
import { passwordResetEmailTemplate } from "./passwordEmail.template";

export class AuthNotifierService implements AuthNotifier {
  constructor(private readonly emailAdapter = new ResendService()) {}

  async sendOtp(params: {
    provider: ContactProvider;
    target: string;
    purpose: VerificationPurpose;
    otp: string;
  }): Promise<void> {
    switch (params.provider) {
      case "EMAIL": {
        const subject =
          params.purpose === "SIGNUP_EMAIL"
            ? `Your ${env.APP_NAME} verification code is ${params.otp}`
            : `Your ${env.APP_NAME} account link code is ${params.otp}`;

        await this.emailAdapter.send({
          to: params.target,
          subject,
          text: `Your verification code is ${params.otp}. It expires soon. If you didn't request this code, ignore this email.`,
          html: optEmailTemplate(params.otp, env.OTP_TTL_MS),
        });
        return;
      }

      case "MOBILE":
        console.log(params.otp);
        console.log("SMS OTP delivery is not configured");
        return;
      default: {
        const provider: never = params.provider;
        throw new Error(`Unsupported notification provider: ${provider}`);
      }
    }
  }

  async sendPasswordReset(params: {
    provider: ContactProvider;
    target: string;
    token: string;
  }): Promise<void> {
    switch (params.provider) {
      case "EMAIL": {
        const resetUrl = new URL("/reset-password", env.FRONTEND_URL);
        resetUrl.searchParams.set("token", params.token);
        console.log(params.target);
        await this.emailAdapter.send({
          to: params.target,
          subject: `Reset your ${env.APP_NAME} password`,
          text: [
            "We received a request to reset your password.",
            `Reset your password using this link: ${resetUrl.toString()}`,
            "If you didn't request this, ignore this email.",
          ].join("\n\n"),
          html: passwordResetEmailTemplate(resetUrl),
        });
        return;
      }

      case "MOBILE":
        console.log(params.token);
        console.log("SMS password-reset delivery is not configured");
        return;
      default: {
        const provider: never = params.provider;
        throw new Error(`Unsupported notification provider: ${provider}`);
      }
    }
  }
}
