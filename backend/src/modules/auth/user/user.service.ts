import { env } from "../../../config/env";
import { AuthProvider } from "../../../generated/prisma/enums";
import { ApiError } from "../../../utils/apiError";
import { randomToken, sha256 } from "../../../utils/crypto.util";
import { hashPassword, verifyPassword } from "../../../utils/password.util";
import { AuthRepository } from "../auth.repository";
import { ContactProvider } from "../auth.type";
import { IdentityRepository } from "../identity/identity.repository";
import { AuthNotifier } from "../notification/authNotifier";
import { SessionRepository } from "../session/session.repository";
import { UserRepository } from "./user.repository";

export class UserService {
  constructor(
    private readonly userRepo: UserRepository,
    private readonly identityRepo: IdentityRepository,
    private readonly sessionRepo: SessionRepository,
    private readonly notifier: AuthNotifier,
  ) {}

  async createUserWithIdentity(
    name: string | null,
    passwordHash: string | null,
    provider: AuthProvider,
    username: string,
    verifiedAt: Date | null = null,
    tx?: AuthRepository.tc,
  ) {
    return this.userRepo.createUserWithIdentity(
      {
        name,
        passwordHash,
        provider,
        providerIdentityId: username,
        verifiedAt: verifiedAt,
      },
      tx,
    );
  }

  async setPassword(
    userId: string,
    passwordHash: string,
    tx?: AuthRepository.tc,
  ) {
    return this.userRepo.setPasswordHash(userId, passwordHash, tx);
  }

  async findUserPassword(userId: string) {
    return this.userRepo.findUserPassword(userId);
  }

  async resetPassword(token: string, newPassword: string) {
    const tokenHash = sha256(token);
    const bad = () =>
      new ApiError("INVALID_OR_EXPIRED_TOKEN", "Expired or Invalid token", 400);

    const rec = await this.userRepo.findResetToken(tokenHash);
    if (!rec || rec.usedAt || rec.expiresAt <= new Date()) throw bad();

    const passwordHash = await hashPassword(newPassword);
    await this.userRepo.transaction(async (tx) => {
      if (!(await this.userRepo.consumeResetToken(tokenHash, tx))) throw bad(); // only one concurrent request wins
      await this.userRepo.setPasswordHash(rec.userId, passwordHash, tx);
      await this.sessionRepo.revokeSessionsByUser(rec.userId, undefined, tx);
      await this.userRepo.deleteResetTokensForUser(rec.userId, tx);
    });
  }

  // 11. Change password (user has one)
  async changePassword(
    userId: string,
    sessionId: string,
    current: string,
    next: string,
  ) {
    const user = await this.userRepo.findUserPassword(userId);
    if (!user?.passwordHash)
      throw new ApiError(
        "PASSWORD_NOT_SET",
        "No password is set for this account, login using non password method",
        409,
      );
    if (!(await verifyPassword(user.passwordHash, current)))
      throw new ApiError(
        "INVALID_CURRENT_PASSWORD",
        "Current password doesn't match",
        403,
      );

    const passwordHash = await hashPassword(next);
    await this.userRepo.transaction(async (tx) => {
      await this.userRepo.setPasswordHash(userId, passwordHash, tx);
      await this.sessionRepo.revokeSessionsByUser(userId, sessionId, tx); // keep this device
    });
  }

  // 11. Set password (Google-only user). Route requires requireRecentAuth.
  async setUnsetPassword(userId: string, sessionId: string, next: string) {
    const passwordHash = await hashPassword(next);
    if (!(await this.userRepo.setPasswordIfUnset(userId, passwordHash)))
      throw new ApiError(
        "PASSWORD_ALREADY_SET",
        "Account already have a password",
        409,
      );
    await this.sessionRepo.revokeSessionsByUser(userId, sessionId);
  }

  // 4. Always resolves; the controller returns the same generic message either way
  async requestReset(provider: ContactProvider, username: string) {
    const identity = await this.identityRepo.findIdentity(provider, username);
    if (!identity?.verifiedAt) return; // not eligible: silently do nothing

    const token = randomToken();
    await this.userRepo.replaceResetToken({
      userId: identity.userId,
      identityId: identity.id,
      tokenHash: sha256(token),
      expiresAt: new Date(Date.now() + env.RESET_TTL_MS),
    });
    // don't await: response time must not reveal that an account exists
    void this.notifier
      .sendPasswordReset({
        provider: provider,
        target: username,
        token,
      })
      .catch((err) => console.log({ err }, "reset delivery failed"));
  }
}
