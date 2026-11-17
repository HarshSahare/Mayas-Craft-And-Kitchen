import { GoogleCodeInput } from "shared/modules/auth";
import { GoogleOAuth } from "../../../../infrastructure/google/googleClient";
import { ApiError } from "../../../../utils/apiError";
import { isUniqueViolation, retryOnce } from "../../auth.helper";
import { ClientMeta, SessionTokens } from "../../auth.type";
import { IdentityService } from "../../identity/identity.service";
import { SessionService } from "../../session/session.service";
import { UserService } from "../../user/user.service";
import { AuthGoogleRepository } from "./google.repository";
import { UserRoles } from "../../user/user.type";

const PROVIDER = "GOOGLE" as const;

export class AuthGoogleService {
  constructor(
    private repo: AuthGoogleRepository,
    private google: GoogleOAuth,
    private identityService: IdentityService,
    private userService: UserService,
    private sessionService: SessionService,
  ) {}

  // Login + signup in one call. A new Google identity => new user.
  // Deliberately NOT merged by email: the user links Google from inside an
  // authenticated session instead (prevents account takeover via email match).
  async login(
    input: GoogleCodeInput,
    meta: ClientMeta,
  ): Promise<SessionTokens & { role: string }> {
    const g = await this.google.verifyCode(input);
    const { userId, identityId, role } = await retryOnce(() =>
      this.repo.transaction(async (tx) => {
        const found = await this.identityService.findIdentity(
          PROVIDER,
          g.sub,
          tx,
        );
        if (found)
          return {
            userId: found.userId,
            identityId: found.id,
            role: found.user.role?.name,
          };

        const created = await this.userService.createUserWithIdentity(
          g.name,
          null, // no password; user can set one later via /user/password/set
          PROVIDER,
          g.sub,
          new Date(), // Google already authenticated them
          tx,
        );
        if (!created.identityId)
          throw new ApiError("SIGNUP_FAILED", "Could not create account", 500);
        return {
          userId: created.userId,
          identityId: created.identityId,
          role: UserRoles.USER,
        };
      }),
    );

    return {
      ...(await this.sessionService.startSession(userId, identityId, meta)),
      role: role ?? UserRoles.USER,
    };
  }

  // Authenticated user attaches Google to their account
  async link(userId: string, input: GoogleCodeInput) {
    const g = await this.google.verifyCode(input);

    const existing = await this.identityService.findIdentity(PROVIDER, g.sub);
    if (existing) {
      if (existing.userId === userId) return; // idempotent
      throw new ApiError(
        "IDENTIFIER_IN_USE",
        "This Google account is already linked to another account",
        409,
      );
    }
    if (
      await this.identityService.findIdentityByUserAndProvider(userId, PROVIDER)
    ) {
      throw new ApiError(
        "PROVIDER_ALREADY_LINKED",
        "A Google account is already linked to this account",
        409,
      );
    }
    try {
      await this.identityService.createVerifiedIdentity(
        userId,
        PROVIDER,
        g.sub,
      );
    } catch (e) {
      if (isUniqueViolation(e))
        throw new ApiError(
          "IDENTIFIER_IN_USE",
          "This Google account is already linked to another account",
          409,
        );
      throw e;
    }
  }

  async unlink(userId: string, sessionId: string) {
    const identity = await this.identityService.findIdentityByUserAndProvider(
      userId,
      PROVIDER,
    );
    if (!identity)
      throw new ApiError(
        "GOOGLE_LINK_NOT_FOUND",
        "No Google account is linked to this account",
        404,
      );
    await this.identityService.unlink(userId, sessionId, identity.id);
  }

  // Recent-auth refresh for users without a password
  async reauth(userId: string, sessionId: string, input: GoogleCodeInput) {
    const g = await this.google.verifyCode(input);
    const identity = await this.identityService.findIdentity(PROVIDER, g.sub);
    if (!identity || identity.userId !== userId)
      throw new ApiError("REAUTH_FAILED", "Re-authentication failed", 403);
    await this.sessionService.touchAuthenticatedAt(sessionId);
  }
}
