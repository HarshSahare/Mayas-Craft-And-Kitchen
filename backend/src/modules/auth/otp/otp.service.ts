import { env } from "../../../config/env";
import { VerificationPurpose } from "../../../generated/prisma/client";
import { ApiError } from "../../../utils/apiError";
import { generateOtp, hmacOtp, safeEqualHex } from "../../../utils/crypto.util";
import { AuthRepository } from "../auth.repository";
import { ContactProvider } from "../auth.type";
import { AuthNotifier } from "../notification/authNotifier";
import { OtpRepository } from "./otp.repository";

export type ChallengeKey = {
  userId: string;
  purpose: VerificationPurpose;
  target: string;
};

export class OtpService {
  constructor(
    private readonly repo: OtpRepository,
    private readonly notifier: AuthNotifier,
  ) {}

  // Call inside the caller's transaction; the OTP is sent only AFTER commit via deliver()
  async issue(tx: AuthRepository.tc, key: ChallengeKey) {
    const otp = generateOtp();
    const row = await this.repo.upsertOtp(
      {
        ...key,
        codeHash: hmacOtp({ ...key, otp }),
        expiresAt: new Date(Date.now() + env.OTP_TTL_MS),
      },
      tx,
    );
    return { otp, challengeId: row.id };
  }

  async assertCanResend(key: ChallengeKey, tx?: AuthRepository.tc) {
    const row = await this.repo.findOtp(
      key.userId,
      key.purpose,
      key.target,
      tx,
    );
    if (
      row?.sentAt &&
      Date.now() - row.sentAt.getTime() < env.OTP_RESEND_COOLDOWN_MS
    ) {
      throw new ApiError(
        "RESEND_TOO_SOON",
        "Resend too soon, please wait for sometime and then try again",
        429,
      );
    }
  }

  /** Returns false if delivery failed; the client may retry immediately because sentAt stays null. */
  async deliver(
    provider: ContactProvider,
    key: ChallengeKey,
    issued: { otp: string; challengeId: string },
  ) {
    try {
      await this.notifier.sendOtp({
        provider,
        target: key.target,
        purpose: key.purpose,
        otp: issued.otp,
      });

      await this.repo.markOtpSent(issued.challengeId);
      return true;
    } catch (err) {
      return false;
    }
  }

  /** Validates and counts the attempt. Does NOT consume; the caller consumes inside its own transaction. */
  async check(key: ChallengeKey & { otp: string }) {
    const row = await this.repo.findOtp(key.userId, key.purpose, key.target);
    if (!row || row.consumedAt || row.expiresAt <= new Date())
      throw new ApiError(
        "INVALID_OR_EXPIRED_OTP",
        "Invalid or expired OTP",
        401,
      );

    // increment FIRST, atomically, so parallel guesses can't exceed the limit
    if (!(await this.repo.incrementOtpAttempts(row.id, env.OTP_MAX_ATTEMPTS))) {
      throw new ApiError(
        "TOO_MANY_ATTEMPTS",
        "Too many attempt, please try again after some time",
        429,
      );
    }
    if (!safeEqualHex(row.codeHash, hmacOtp(key)))
      throw new ApiError(
        "INVALID_OR_EXPIRED_OTP",
        "Invalid or expired OTP",
        401,
      );
    return { id: row.id, codeHash: row.codeHash };
  }

  async consume(tx: AuthRepository.tc, c: { id: string; codeHash: string }) {
    if (!(await this.repo.consumeOtp(c.id, c.codeHash, tx)))
      throw new ApiError(
        "INVALID_OR_EXPIRED_OTP",
        "Invalid or expired OTP",
        401,
      );
  }
}
