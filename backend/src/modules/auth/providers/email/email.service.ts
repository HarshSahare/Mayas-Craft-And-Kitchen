import { ApiError, invalidCredentials } from "../../../../utils/apiError";
import { hashPassword, verifyPassword } from "../../../../utils/password.util";
import { retryOnce } from "../../auth.helper";
import { ClientMeta, SessionTokens } from "../../auth.type";
import { SIGNUP_PURPOSE } from "../../auth.type";
import { IdentityService } from "../../identity/identity.service";
import { OtpService } from "../../otp/otp.service";
import { SessionService } from "../../session/session.service";
import { UserService } from "../../user/user.service";
import { UserRoles } from "../../user/user.type";
import { AuthEmailRepository } from "./email.repository";

export class AuthEmailService {
  constructor(
    private repo: AuthEmailRepository,
    private identityService: IdentityService,
    private userService: UserService,
    private sessionService: SessionService,
    private otp: OtpService,
  ) {}

  private provider: "EMAIL" = "EMAIL";

  async signup(name: string, username: string, password: string) {
    const purpose = SIGNUP_PURPOSE[this.provider];
    const passwordHash = await hashPassword(password);

    const { userId, issued } = await retryOnce(() =>
      this.repo.transaction(async (tx) => {
        const existing = await this.identityService.findIdentity(
          this.provider,
          username,
          tx,
        );

        if (!existing) {
          const { userId } = await this.userService.createUserWithIdentity(
            name,
            passwordHash,
            this.provider,
            username,
            null,
            tx,
          );
          return {
            userId,
            issued: await this.otp.issue(tx, {
              userId,
              purpose,
              target: username,
            }),
          };
        }
        if (existing.verifiedAt)
          throw new ApiError(
            "ACCOUNT_EXISTS",
            "Account already exist with this email, please login or use forgot password",
            409,
          );

        const identities = await this.identityService.listIdentities(
          existing.userId,
          tx,
        );

        if (identities.length > 1)
          throw new ApiError(
            "LOGIN_AND_LINK_REQUIRED",
            "Previously an attempt of linking this email to a account was initiated but was not successful so please login and try to link again. If that linking was not done by you please contact the website owner for help",
            409,
          );

        const key = { userId: existing.userId, purpose, target: username };
        await this.otp.assertCanResend(key, tx);
        await this.userService.setPassword(existing.userId, passwordHash, tx); // restart the pending signup
        return {
          userId: existing.userId,
          issued: await this.otp.issue(tx, key),
        };
      }),
    );

    const delivered = await this.otp.deliver(
      this.provider,
      { userId, purpose, target: username },
      issued,
    );
    return { delivered };
  }

  // 3. Verify signup OTP (userId comes from the identity, never from the client)
  async verifySignup(username: string, otp: string) {
    const purpose = SIGNUP_PURPOSE[this.provider];

    const identity = await this.identityService.findIdentity(
      this.provider,
      username,
    );
    if (!identity || identity.verifiedAt)
      throw new ApiError(
        "INVALID_OR_EXPIRED_OTP",
        "Invalid or expired OTP",
        401,
      );

    const challenge = await this.otp.check({
      userId: identity.userId,
      purpose,
      target: username,
      otp,
    });
    await this.repo.transaction(async (tx) => {
      await this.otp.consume(tx, challenge);
      await this.identityService.verifyIdentity(identity.id, tx);
    });
  }

  // 1. Login
  async login(
    username: string,
    password: string,
    meta: ClientMeta,
  ): Promise<SessionTokens & { role: string }> {
    const identity = await this.identityService.findIdentity(
      this.provider,
      username,
    );
    const hash = identity?.user.passwordHash;

    if (!identity) {
      throw new ApiError("INVALID_CREDENTIALS", "Invalid credentials", 401);
    }

    if (!hash)
      throw new ApiError(
        "PASSWORD_NOT_SET",
        "No password was set for this account , please login using methods that doesn't require password and then set the password",
        401,
      );

    if (!(await verifyPassword(hash, password))) throw invalidCredentials();
    // only someone who knows the password learns the identity is unverified
    if (!identity.verifiedAt)
      throw new ApiError(
        "IDENTITY_NOT_VERIFIED",
        "This login method is not verified",
        403,
      );

    return {
      ...(await this.sessionService.startSession(
        identity.user.id,
        identity.id,
        meta,
      )),
      role: identity.user.role?.name ?? UserRoles.USER,
    };
  }

  async unlink(userId: string, sessionId: string) {
    const identities = await this.identityService.listIdentities(userId);
    const targetIdentity = identities.filter(
      (i) => i.provider === this.provider,
    )[0];

    if (!targetIdentity)
      throw new ApiError(
        "MOBILE_LINK_NOT_FOUND",
        "No mobile is linked to this account",
        503,
      );

    await this.identityService.unlink(userId, sessionId, targetIdentity.id);
  }

  async link(username: string, userId: string) {
    await this.identityService.requestLink(userId, this.provider, username);
  }

  async verifyLink(username: string, otp: string, userId: string) {
    await this.identityService.verifyLink(userId, this.provider, username, otp);
  }
}
