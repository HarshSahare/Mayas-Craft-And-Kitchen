import { PrismaClient } from "../../../../generated/prisma/client";
import { AuthRepository } from "../../auth.repository";

export class AuthEmailRepository extends AuthRepository {
  constructor(prisma: PrismaClient) {
    super(prisma);
  }
}
