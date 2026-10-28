/*
  Warnings:

  - The values [PASSWORD_RESET] on the enum `VerificationPurpose` will be removed. If these variants are still used in the database, this will fail.
  - A unique constraint covering the columns `[previousRefreshTokenHash]` on the table `Session` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId,purpose,target]` on the table `VerificationOtp` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `identityId` to the `PasswordResetToken` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "VerificationPurpose_new" AS ENUM ('SIGNUP_EMAIL', 'SIGNUP_MOBILE', 'LINK_EMAIL', 'LINK_MOBILE');
ALTER TABLE "VerificationOtp" ALTER COLUMN "purpose" TYPE "VerificationPurpose_new" USING ("purpose"::text::"VerificationPurpose_new");
ALTER TYPE "VerificationPurpose" RENAME TO "VerificationPurpose_old";
ALTER TYPE "VerificationPurpose_new" RENAME TO "VerificationPurpose";
DROP TYPE "public"."VerificationPurpose_old";
COMMIT;

-- DropIndex
DROP INDEX "VerificationOtp_userId_purpose_target_idx";

-- AlterTable
ALTER TABLE "PasswordResetToken" ADD COLUMN     "authIdentityId" UUID,
ADD COLUMN     "identityId" UUID NOT NULL;

-- AlterTable
ALTER TABLE "Session" ADD COLUMN     "authenticatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "previousRefreshTokenHash" TEXT,
ADD COLUMN     "rotatedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "VerificationOtp" ADD COLUMN     "sentAt" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "Session_previousRefreshTokenHash_key" ON "Session"("previousRefreshTokenHash");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationOtp_userId_purpose_target_key" ON "VerificationOtp"("userId", "purpose", "target");

-- AddForeignKey
ALTER TABLE "PasswordResetToken" ADD CONSTRAINT "PasswordResetToken_authIdentityId_fkey" FOREIGN KEY ("authIdentityId") REFERENCES "AuthIdentity"("id") ON DELETE SET NULL ON UPDATE CASCADE;
