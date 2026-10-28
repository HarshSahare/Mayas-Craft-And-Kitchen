import {
  PrismaClient,
  VerificationPurpose,
} from "../../../generated/prisma/client";
import { AuthRepository } from "../auth.repository";

export class OtpRepository extends AuthRepository {
  constructor(prisma: PrismaClient) {
    super(prisma);
  }

  findOtp(
    userId: string,
    purpose: VerificationPurpose,
    target: string,
    tx?: AuthRepository.tc,
  ) {
    return this.c(tx).verificationOtp.findUnique({
      where: { userId_purpose_target: { userId, purpose, target } },
    });
  }

  upsertOtp(
    d: {
      userId: string;
      purpose: VerificationPurpose;
      target: string;
      codeHash: string;
      expiresAt: Date;
    },
    tx?: AuthRepository.tc,
  ) {
    const fresh = {
      codeHash: d.codeHash,
      expiresAt: d.expiresAt,
      attempts: 0,
      consumedAt: null,
      sentAt: null,
      createdAt: new Date(),
    };
    return this.c(tx).verificationOtp.upsert({
      where: {
        userId_purpose_target: {
          userId: d.userId,
          purpose: d.purpose,
          target: d.target,
        },
      },
      create: {
        userId: d.userId,
        purpose: d.purpose,
        target: d.target,
        ...fresh,
      },
      update: fresh,
    });
  }
  markOtpSent(id: string) {
    return this.prisma.verificationOtp.update({
      where: { id },
      data: { sentAt: new Date() },
    });
  }
  async incrementOtpAttempts(id: string, max: number) {
    const r = await this.prisma.verificationOtp.updateMany({
      where: {
        id,
        consumedAt: null,
        expiresAt: { gt: new Date() },
        attempts: { lt: max },
      },
      data: { attempts: { increment: 1 } },
    });
    return r.count === 1;
  }
  async consumeOtp(id: string, codeHash: string, tx: AuthRepository.tc) {
    const r = await tx.verificationOtp.updateMany({
      where: { id, codeHash, consumedAt: null, expiresAt: { gt: new Date() } },
      data: { consumedAt: new Date() },
    });
    return r.count === 1;
  }
}
