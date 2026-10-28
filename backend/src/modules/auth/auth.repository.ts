import { Prisma, PrismaClient } from "../../generated/prisma/client";

export namespace AuthRepository {
  export type tc = Prisma.TransactionClient;
}

export class AuthRepository {
  constructor(protected readonly prisma: PrismaClient) {}
  protected c(tx?: AuthRepository.tc): AuthRepository.tc {
    return tx ?? this.prisma;
  }
  transaction = <T>(fn: (tx: AuthRepository.tc) => Promise<T>) =>
    this.prisma.$transaction(fn);
}
