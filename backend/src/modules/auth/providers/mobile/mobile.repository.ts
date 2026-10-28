import { PrismaClient } from "../../../../generated/prisma/client";
import { AuthRepository } from "../../auth.repository";

export class AuthMobileRepository extends AuthRepository {
  constructor(prisma: PrismaClient) {
    super(prisma);
  }
}
