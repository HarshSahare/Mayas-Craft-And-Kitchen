import { env } from "../../../config/env";
import { ApiError, unauthorized } from "../../../utils/apiError";
import { randomToken, sha256 } from "../../../utils/crypto.util";
import { verifyPassword } from "../../../utils/password.util";
import { signAccessToken } from "../../../utils/token.util";
import { AuthRepository } from "../auth.repository";
import { ClientMeta, SessionTokens } from "../auth.type";
import { IdentityRepository } from "../identity/identity.repository";
import { UserRepository } from "../user/user.repository";
import { UserRoles } from "../user/user.type";
import { SessionRepository } from "./session.repository";

export class SessionService {
  constructor(
    private readonly sessionRepo: SessionRepository,
    private readonly userRepo: UserRepository,
    private readonly identityRepo: IdentityRepository,
  ) {}

  async reauthWithPassword(
    userId: string,
    sessionId: string,
    password: string,
  ) {
    const user = await this.userRepo.findUserPassword(userId);
    if (
      !user?.passwordHash ||
      !(await verifyPassword(user.passwordHash, password))
    ) {
      throw new ApiError(
        "INVALID_CURRENT_PASSWORD",
        "Current password doesn't",
        401,
      );
    }
    await this.sessionRepo.touchAuthenticatedAt(sessionId);
  }

  async getAccessToken(
    refreshToken: string,
  ): Promise<SessionTokens & { role: string }> {
    if (!refreshToken)
      throw unauthorized("NO_REFRESH_TOKEN", "No refresh token found");

    const hash = sha256(refreshToken);
    const now = new Date();
    const session = await this.sessionRepo.findSessionByRefreshHash(hash);
    if (session) {
      if (session.revokedAt || session.expiresAt <= now)
        throw unauthorized("SESSION_EXPIRED", "Session expired");

      return {
        userId: session.userId,
        refreshToken: refreshToken,
        refreshExpiresAt: new Date(
          (session.rotatedAt
            ? session.rotatedAt.getTime()
            : session.createdAt.getTime()) + env.REFRESH_TTL_MS,
        ),
        accessToken: await signAccessToken(session.userId, session.id),
        role: session.user.role?.name ?? UserRoles.USER,
      };
    }
    throw unauthorized("INVALID_REFRESH_TOKEN", "Invalid refresh token");
  }

  async refresh(
    refreshToken?: string,
  ): Promise<SessionTokens & { role: string }> {
    if (!refreshToken)
      throw unauthorized("NO_REFRESH_TOKEN", "No refresh token found");
    const hash = sha256(refreshToken);
    const now = new Date();

    const session = await this.sessionRepo.findSessionByRefreshHash(hash);
    if (session) {
      if (session.revokedAt || session.expiresAt <= now)
        throw unauthorized("SESSION_EXPIRED", "Session expired");

      const next = randomToken();
      const refreshExpiresAt = new Date(now.getTime() + env.REFRESH_TTL_MS);
      const ok = await this.sessionRepo.rotateRefreshToken({
        id: session.id,
        oldHash: hash,
        newHash: sha256(next),
        expiresAt: refreshExpiresAt,
        now,
      });
      if (!ok) throw new ApiError("REFRESH_RACE", "Refresh Race", 409); // lost a concurrent rotation, so retry
      return {
        userId: session.userId,
        refreshToken: next,
        refreshExpiresAt,
        accessToken: await signAccessToken(session.userId, session.id),
        role: session.user.role?.name ?? UserRoles.USER,
      };
    }

    // Not the current token: is it the one we just rotated away from?
    const stale = await this.sessionRepo.findSessionByPreviousRefreshHash(hash);
    if (stale && !stale.revokedAt) {
      if (
        stale.rotatedAt &&
        now.getTime() - stale.rotatedAt.getTime() <= env.REFRESH_GRACE_MS
      ) {
        throw new ApiError("REFRESH_RACE", "Refresh Race", 409); // legitimate race, no revocation
      }
      await this.sessionRepo.revokeSession(stale.id); // reuse after grace = treat as theft (this session only)
    }
    throw unauthorized("INVALID_REFRESH_TOKEN", "Invalid refresh token");
  }

  // 10. Logout
  async logout(refreshToken?: string) {
    if (!refreshToken) return;
    const s = await this.sessionRepo.findSessionByAnyRefreshHash(
      sha256(refreshToken),
    );
    if (s) await this.sessionRepo.revokeSession(s.id);
  }
  async logoutAll(userId: string) {
    await this.sessionRepo.revokeSessionsByUser(userId);
  }

  async startSession(
    userId: string,
    identityId: string,
    meta: ClientMeta = {
      ip: null,
      userAgent: null,
    },
  ): Promise<SessionTokens> {
    const refreshToken = randomToken();
    const refreshExpiresAt = new Date(Date.now() + env.REFRESH_TTL_MS);
    const session = await this.sessionRepo.createSession({
      userId,
      authIdentityId: identityId,
      refreshTokenHash: sha256(refreshToken),
      expiresAt: refreshExpiresAt,
      ipAddress: meta.ip,
      userAgent: meta.userAgent,
    });
    void this.identityRepo.touchIdentityLogin(identityId).catch(() => {});
    return {
      userId,
      accessToken: await signAccessToken(userId, session.id),
      refreshToken,
      refreshExpiresAt,
    };
  }

  async revokeSessionsByUser(
    userId: string,
    exceptSessionId?: string | undefined,
    tx?: AuthRepository.tc,
  ) {
    return this.sessionRepo.revokeSessionsByUser(userId, exceptSessionId, tx);
  }

  async listActiveSessions(userId: string) {
    return this.sessionRepo.listActiveSessions(userId);
  }

  async revokeUserSession(userId: string, sessionId: string) {
    const result = await this.sessionRepo.revokeUserSession(userId, sessionId);

    return result.count === 1;
  }

  async touchAuthenticatedAt(sessionId: string) {
    return this.sessionRepo.touchAuthenticatedAt(sessionId);
  }
}
