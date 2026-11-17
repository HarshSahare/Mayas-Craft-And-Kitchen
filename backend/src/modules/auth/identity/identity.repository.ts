import { AuthProvider, PrismaClient } from "../../../generated/prisma/client";
import { AuthRepository } from "../auth.repository";

export class IdentityRepository extends AuthRepository {
  constructor(prisma: PrismaClient) {
    super(prisma);
  }

  findIdentity(
    provider: AuthProvider,
    providerIdentityId: string,
    tx?: AuthRepository.tc,
  ) {
    return this.c(tx).authIdentity.findUnique({
      where: { provider_providerIdentityId: { provider, providerIdentityId } },
      include: {
        user: {
          select: {
            id: true,
            passwordHash: true,
            role: { select: { name: true } },
          },
        },
      },
    });
  }

  revokeSessionsByIdentity(
    authIdentityId: string,
    exceptSessionId: string,
    tx?: AuthRepository.tc,
  ) {
    return this.c(tx).session.updateMany({
      where: { authIdentityId, revokedAt: null, id: { not: exceptSessionId } },
      data: { revokedAt: new Date() },
    });
  }

  findIdentityByUserAndProvider(
    userId: string,
    provider: AuthProvider,
    tx?: AuthRepository.tc,
  ) {
    return this.c(tx).authIdentity.findUnique({
      where: { provider_userId: { provider, userId } },
    });
  }

  listIdentities(userId: string, tx?: AuthRepository.tc) {
    return this.c(tx).authIdentity.findMany({ where: { userId } });
  }

  hasVerifiedIdentity(userId: string, provider: AuthProvider) {
    return this.prisma.authIdentity
      .count({ where: { userId, provider, verifiedAt: { not: null } } })
      .then((n) => n > 0);
  }

  // Removes unverified "squatters" of an identifier; drops their users if left without identities
  async evictUnverifiedIdentities(
    provider: AuthProvider,
    providerIdentityId: string,
    tx: AuthRepository.tc,
  ) {
    const stale = await tx.authIdentity.findMany({
      where: { provider, providerIdentityId, verifiedAt: null },
      select: { id: true, userId: true },
    });
    if (!stale.length) return;
    await tx.authIdentity.deleteMany({
      where: { id: { in: stale.map((s) => s.id) } },
    });
    await tx.user.deleteMany({
      where: {
        id: { in: stale.map((s) => s.userId) },
        userIdentity: { none: {} },
      },
    });
  }

  createIdentity(
    d: {
      userId: string;
      provider: AuthProvider;
      providerIdentityId: string;
      verifiedAt: Date;
    },
    tx?: AuthRepository.tc,
  ) {
    return this.c(tx).authIdentity.create({ data: d });
  }

  async verifyIdentity(id: string, tx?: AuthRepository.tc) {
    const r = await this.c(tx).authIdentity.updateMany({
      where: { id, verifiedAt: null },
      data: { verifiedAt: new Date() },
    });
    return r.count === 1;
  }

  deleteIdentity(id: string, tx?: AuthRepository.tc) {
    return this.c(tx).authIdentity.delete({ where: { id } });
  }

  touchIdentityLogin(id: string) {
    return this.prisma.authIdentity.update({
      where: { id },
      data: { lastLogin: new Date() },
    });
  }
}
