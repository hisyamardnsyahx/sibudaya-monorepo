-- CreateTable
CREATE TABLE "kepala_lembaga" (
    "kepala_id" UUID NOT NULL,
    "lembaga_id" UUID NOT NULL,
    "nik_ktp" VARCHAR(16) NOT NULL,
    "nama_depan" VARCHAR(100) NOT NULL,
    "nama_belakang" VARCHAR(100) NOT NULL,
    "file_ktp" VARCHAR(255) NOT NULL,
    "status_verifikasi" VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    "catatan_verifikasi" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "kepala_lembaga_pkey" PRIMARY KEY ("kepala_id")
);

-- AlterTable
ALTER TABLE "lembaga_budaya"
ADD COLUMN "catatan_verifikasi" TEXT,
ADD COLUMN "masa_berlaku_sampai" DATE,
ADD COLUMN "nama_bank" VARCHAR(100),
ADD COLUMN "nama_pemegang_rekening" VARCHAR(255),
ADD COLUMN "nik_lembaga" VARCHAR(100),
ADD COLUMN "nomor_rekening" VARCHAR(100),
ADD COLUMN "sertifikat_file" VARCHAR(255),
ADD COLUMN "status_verifikasi" VARCHAR(20) NOT NULL DEFAULT 'VERIFIED',
ADD COLUMN "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "users"
ADD COLUMN "login_type" VARCHAR(20) NOT NULL DEFAULT 'EMAIL',
ADD COLUMN "nik_lembaga" VARCHAR(100);

-- Backfill nik_lembaga on lembaga_budaya with deterministic unique value
UPDATE "lembaga_budaya"
SET "nik_lembaga" = CONCAT('LB-', REPLACE("lembaga_id"::text, '-', ''))
WHERE "nik_lembaga" IS NULL;

-- Keep users nik_lembaga aligned for lembaga users
UPDATE "users" u
SET "nik_lembaga" = l."nik_lembaga",
    "login_type" = CASE WHEN l."nik_lembaga" IS NOT NULL THEN 'NIK_LEMBAGA' ELSE u."login_type" END
FROM "lembaga_budaya" l
WHERE l."user_id" = u."user_id";

-- Make nik_lembaga required after backfill
ALTER TABLE "lembaga_budaya"
ALTER COLUMN "nik_lembaga" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "kepala_lembaga_lembaga_id_key" ON "kepala_lembaga"("lembaga_id");

-- CreateIndex
CREATE UNIQUE INDEX "kepala_lembaga_nik_ktp_key" ON "kepala_lembaga"("nik_ktp");

-- CreateIndex
CREATE UNIQUE INDEX "lembaga_budaya_nik_lembaga_key" ON "lembaga_budaya"("nik_lembaga");

-- CreateIndex
CREATE UNIQUE INDEX "users_nik_lembaga_key" ON "users"("nik_lembaga");

-- AddForeignKey
ALTER TABLE "kepala_lembaga" ADD CONSTRAINT "kepala_lembaga_lembaga_id_fkey"
FOREIGN KEY ("lembaga_id") REFERENCES "lembaga_budaya"("lembaga_id") ON DELETE CASCADE ON UPDATE CASCADE;
