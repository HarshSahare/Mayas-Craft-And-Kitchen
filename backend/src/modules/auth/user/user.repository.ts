import { AuthProvider, PrismaClient } from "../../../generated/prisma/client";
import { AuthRepository } from "../auth.repository";
import { UserRoles } from "./user.type";

export class UserRepository extends AuthRepository {
  constructor(prisma: PrismaClient) {
    super(prisma);
  }

  async createUserWithIdentity(
    d: {
      name: string | null;
      passwordHash: string | null;
      provider: AuthProvider;
      providerIdentityId: string;
      verifiedAt: Date | null;
    },
    tx?: AuthRepository.tc,
  ) {
    const user = await this.c(tx).user.create({
      data: {
        passwordHash: d.passwordHash,
        role: {
          connectOrCreate: {
            create: {
              name: UserRoles.USER,
            },
            where: {
              name: UserRoles.USER,
            },
          },
        },
        detail: d.name ? { create: { name: d.name } } : {},
        userIdentity: {
          create: {
            provider: d.provider,
            providerIdentityId: d.providerIdentityId,
            verifiedAt: d.verifiedAt,
          },
        },
      },
      include: { userIdentity: { select: { id: true } } },
    });

    return { userId: user.id, identityId: user.userIdentity[0]?.id };
  }

  async findUserPassword(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: { passwordHash: true },
    });
  }

  async setPasswordHash(
    userId: string,
    passwordHash: string,
    tx?: AuthRepository.tc,
  ) {
    return this.c(tx).user.update({
      where: { id: userId },
      data: { passwordHash },
    });
  }

  async setPasswordIfUnset(userId: string, passwordHash: string) {
    const r = await this.prisma.user.updateMany({
      where: { id: userId, passwordHash: null },
      data: { passwordHash },
    });
    return r.count === 1;
  }

  async replaceResetToken(d: {
    userId: string;
    identityId: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    await this.prisma.$transaction([
      this.prisma.passwordResetToken.deleteMany({
        where: { userId: d.userId, usedAt: null },
      }),
      this.prisma.passwordResetToken.create({ data: d }),
    ]);
  }

  async findResetToken(tokenHash: string) {
    return this.prisma.passwordResetToken.findUnique({ where: { tokenHash } });
  }

  async consumeResetToken(tokenHash: string, tx: AuthRepository.tc) {
    const r = await tx.passwordResetToken.updateMany({
      where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } },
      data: { usedAt: new Date() },
    });
    return r.count === 1;
  }

  async deleteResetTokensForUser(userId: string, tx: AuthRepository.tc) {
    return tx.passwordResetToken.deleteMany({ where: { userId } });
  }
}
