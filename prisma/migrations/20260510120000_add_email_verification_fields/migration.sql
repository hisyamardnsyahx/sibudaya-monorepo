-- AlterTable
ALTER TABLE "users"
ADD COLUMN "is_email_verified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "email_verification_token" VARCHAR(255),
ADD COLUMN "email_verification_expires" TIMESTAMP(3),
ADD COLUMN "last_verification_sent_at" TIMESTAMP(3),
ADD COLUMN "verification_send_count" INTEGER NOT NULL DEFAULT 0;
