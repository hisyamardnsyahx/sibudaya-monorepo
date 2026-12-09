ALTER TABLE "users"
ADD COLUMN "password_reset_token_hash" VARCHAR(64),
ADD COLUMN "password_reset_expires" TIMESTAMP(3);
