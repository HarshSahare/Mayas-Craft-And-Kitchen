import { VerificationPurpose } from "../../../generated/prisma/client";
import { ContactProvider } from "../auth.type";

export interface AuthNotifier {
  sendOtp(params: {
    provider: ContactProvider;
    target: string;
    purpose: VerificationPurpose;
    otp: string;
  }): Promise<void>;

  sendPasswordReset(params: {
    provider: ContactProvider;
    target: string;
    token: string;
  }): Promise<void>;
}
