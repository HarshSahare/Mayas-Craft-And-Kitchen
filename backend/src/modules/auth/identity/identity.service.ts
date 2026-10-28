import { AuthProvider } from "../../../generated/prisma/enums";
import { ApiError } from "../../../utils/apiError";
import { AuthRepository } from "../auth.repository";
import { isUniqueViolation } from "../auth.helper";
import { ContactProvider, LINK_PURPOSE } from "../auth.type";
import { OtpService } from "../otp/otp.service";
import { UserRepository } from "../user/user.repository";
import { IdentityRepository } from "./identity.repository";

export class IdentityService {
  constructor(
    private readonly identityRepo: IdentityRepository,
    private readonly userRepo: UserRepository,
    private readonly otp: OtpService,
  ) {}

  async findIdentity(
    provider: AuthProvider,
    username: string,
    tx?: AuthRepository.tc,
  ) {
    return await this.identityRepo.findIdentity(provider, username, tx);
  }

  findIdentityByUserAndProvider(
    userId: string,
    provider: AuthProvider,
    tx?: AuthRepository.tc,
  ) {
    return this.identityRepo.findIdentityByUserAndProvider(
      userId,
      provider,
      tx,
    );
  }

  createVerifiedIdentity(
    userId: string,
    provider: AuthProvider,
    providerIdentityId: string,
    tx?: AuthRepository.tc,
  ) {
    return this.identityRepo.createIdentity(
      { userId, provider, providerIdentityId, verifiedAt: new Date() },
      tx,
    );
  }

  async touchIdentityLogin(identityId: string) {
    return this.identityRepo.touchIdentityLogin(identityId);
  }

  async listIdentities(userId: string, tx?: AuthRepository.tc) {
    return this.identityRepo.listIdentities(userId, tx);
  }

  async verifyIdentity(identityId: string, tx?: AuthRepository.tc) {
    return this.identityRepo.verifyIdentity(identityId, tx);
  }

  async requestLink(
    userId: string,
    provider: ContactProvider,
    username: string,
  ) {
    const purpose = LINK_PURPOSE[provider];

    if (
      await this.identityRepo.findIdentityByUserAndProvider(userId, provider)
    ) {
      throw new ApiError(
        "PROVIDER_ALREADY_LINKED",
        "Account already link with this provider : " + provider,
        409,
      ); // one identity per provider per user
    }
    const taken = await this.identityRepo.findIdentity(provider, username);
    if (taken?.verifiedAt)
      throw new ApiError(
        "IDENTIFIER_IN_USE",
        "Account already link with this provider : " + provider,
        409,
      ); // never merge accounts
    // an unverified row from someone else is a squatter; it gets evicted if we verify first

    const key = { userId, purpose, target: username };
    await this.otp.assertCanResend(key);
    const issued = await this.identityRepo.transaction((tx) =>
      this.otp.issue(tx, key),
    );
    const delivered = await this.otp.deliver(provider, key, issued);
    return { delivered };
  }

  // 7. Verify link. userId comes from the session.
  async verifyLink(
    userId: string,
    provider: ContactProvider,
    username: string,
    otp: string,
  ) {
    const purpose = LINK_PURPOSE[provider];

    const challenge = await this.otp.check({
      userId,
      purpose,
      target: username,
      otp,
    });
    try {
      await this.identityRepo.transaction(async (tx) => {
        await this.otp.consume(tx, challenge);
        if (
          await this.identityRepo.findIdentityByUserAndProvider(
            userId,
            provider,
            tx,
          )
        ) {
          throw new ApiError(
            "PROVIDER_ALREADY_LINKED",
            "Account already link with this provider : " + provider,
            409,
          );
        }
        await this.identityRepo.evictUnverifiedIdentities(
          provider,
          username,
          tx,
        );
        await this.identityRepo.createIdentity(
          {
            userId,
            provider,
            providerIdentityId: username,
            verifiedAt: new Date(),
          },
          tx,
        );
      });
    } catch (e) {
      if (isUniqueViolation(e))
        throw new ApiError(
          "IDENTIFIER_IN_USE",
          "Account already link with this provider : " + provider,
          409,
        ); // concurrent link: DB constraint decides
      throw e;
    }
  }

  // 12. Unlink
  async unlink(userId: string, sessionId: string, identityId: string) {
    const identities = await this.identityRepo.listIdentities(userId);
    const target = identities.find((i) => i.id === identityId);
    if (!target)
      throw new ApiError(
        "IDENTITY_NOT_FOUND",
        "Link not found to this provider ",
        404,
      );

    const user = await this.userRepo.findUserPassword(userId);
    const rest = identities.filter((i) => i.id !== identityId && i.verifiedAt);
    // Usable login method = Google, OR a password plus a verified email/phone
    const canStillLogin =
      rest.some((i) => i.provider === "GOOGLE") ||
      (!!user?.passwordHash && rest.some((i) => i.provider !== "GOOGLE"));
    if (!canStillLogin)
      throw new ApiError(
        "LAST_LOGIN_METHOD",
        "Add another login method first",
        409,
      );

    await this.identityRepo.transaction(async (tx) => {
      await this.identityRepo.revokeSessionsByIdentity(
        identityId,
        sessionId,
        tx,
      ); // before delete (FK is SetNull)
      await this.identityRepo.deleteIdentity(identityId, tx);
    });
  }
}
