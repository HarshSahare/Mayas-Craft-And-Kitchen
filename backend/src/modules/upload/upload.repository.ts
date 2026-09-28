import { PrismaClient } from "../../generated/prisma/client";

export class UploadRepository {
  constructor(private prisma: PrismaClient) {}
}
