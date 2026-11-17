import { Prisma, PrismaClient } from "../../../generated/prisma/client";
import { AuthRepository } from "../auth.repository";

export class SessionRepository extends AuthRepository {
  constructor(prisma: PrismaClient) {
    super(prisma);
  }

  async createSession(d: Prisma.SessionUncheckedCreateInput) {
    return this.prisma.session.create({ data: d });
  }

  async findActiveSession(id: string) {
    return this.prisma.session.findFirst({
      where: { id, revokedAt: null, expiresAt: { gt: new Date() } },
      select: {
        id: true,
        userId: true,
        authenticatedAt: true,
        user: {
          select: {
            role: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });
  }

  async findSessionByRefreshHash(h: string) {
    return this.prisma.session.findUnique({
      where: { refreshTokenHash: h },
      include: { user: { select: { role: { select: { name: true } } } } },
    });
  }

  async findSessionByPreviousRefreshHash(h: string) {
    return this.prisma.session.findUnique({
      where: { previousRefreshTokenHash: h },
    });
  }

  async findSessionByAnyRefreshHash(h: string) {
    return this.prisma.session.findFirst({
      where: { OR: [{ refreshTokenHash: h }, { previousRefreshTokenHash: h }] },
    });
  }

  async rotateRefreshToken(p: {
    id: string;
    oldHash: string;
    newHash: string;
    expiresAt: Date;
    now: Date;
  }) {
    const r = await this.prisma.session.updateMany({
      where: {
        id: p.id,
        refreshTokenHash: p.oldHash,
        revokedAt: null,
        expiresAt: { gt: p.now },
      },
      data: {
        refreshTokenHash: p.newHash,
        previousRefreshTokenHash: p.oldHash,
        rotatedAt: p.now,
        lastUsedAt: p.now,
        expiresAt: p.expiresAt,
      },
    });
    return r.count === 1;
  }

  async revokeSession(id: string) {
    return this.prisma.session.updateMany({
      where: { id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeSessionsByUser(
    userId: string,
    exceptSessionId?: string,
    tx?: AuthRepository.tc,
  ) {
    return this.c(tx).session.updateMany({
      where: {
        userId,
        revokedAt: null,
        ...(exceptSessionId && { id: { not: exceptSessionId } }),
      },
      data: { revokedAt: new Date() },
    });
  }

  async touchAuthenticatedAt(sessionId: string) {
    return this.prisma.session.update({
      where: { id: sessionId },
      data: { authenticatedAt: new Date() },
    });
  }

  async listActiveSessions(userId: string) {
    return this.prisma.session.findMany({
      where: {
        userId,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      select: {
        id: true,
        ipAddress: true,
        userAgent: true,
        deviceName: true,
        deviceType: true,
        createdAt: true,
        lastUsedAt: true,
        authenticatedAt: true,
        expiresAt: true,
      },
      orderBy: {
        lastUsedAt: "desc",
      },
    });
  }

  async revokeUserSession(userId: string, sessionId: string) {
    return this.prisma.session.updateMany({
      where: {
        id: sessionId,
        userId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  }
}
