-- CreateEnum
CREATE TYPE "FrekuensiPengajuan" AS ENUM ('SEKALI_SETAHUN', 'BERKALI_KALI');

-- AlterTable
ALTER TABLE "lembaga_budaya" ADD COLUMN     "kabupaten_kota" VARCHAR(100),
ADD COLUMN     "kecamatan" VARCHAR(100),
ADD COLUMN     "kelurahan_desa" VARCHAR(100),
ADD COLUMN     "kode_pos" VARCHAR(10),
ADD COLUMN     "provinsi" VARCHAR(100);

-- AlterTable
ALTER TABLE "paket_fasilitasi" ADD COLUMN     "frekuensi_pengajuan" "FrekuensiPengajuan" NOT NULL DEFAULT 'BERKALI_KALI';

-- AlterTable
ALTER TABLE "pengajuan" ADD COLUMN     "email_pic" VARCHAR(255),
ADD COLUMN     "no_hp_pic" VARCHAR(20);

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "avatar_file" VARCHAR(255),
ALTER COLUMN "email_verification_token" SET DATA TYPE VARCHAR(500);

-- CreateTable
CREATE TABLE "reg_provinsi" (
    "id" VARCHAR(2) NOT NULL,
    "name" VARCHAR(255) NOT NULL,

    CONSTRAINT "reg_provinsi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reg_kabupaten" (
    "id" VARCHAR(4) NOT NULL,
    "provinsi_id" VARCHAR(2) NOT NULL,
    "name" VARCHAR(255) NOT NULL,

    CONSTRAINT "reg_kabupaten_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reg_kecamatan" (
    "id" VARCHAR(7) NOT NULL,
    "kabupaten_id" VARCHAR(4) NOT NULL,
    "name" VARCHAR(255) NOT NULL,

    CONSTRAINT "reg_kecamatan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reg_kelurahan" (
    "id" VARCHAR(10) NOT NULL,
    "kecamatan_id" VARCHAR(7) NOT NULL,
    "name" VARCHAR(255) NOT NULL,

    CONSTRAINT "reg_kelurahan_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "reg_kabupaten" ADD CONSTRAINT "reg_kabupaten_provinsi_id_fkey" FOREIGN KEY ("provinsi_id") REFERENCES "reg_provinsi"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reg_kecamatan" ADD CONSTRAINT "reg_kecamatan_kabupaten_id_fkey" FOREIGN KEY ("kabupaten_id") REFERENCES "reg_kabupaten"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reg_kelurahan" ADD CONSTRAINT "reg_kelurahan_kecamatan_id_fkey" FOREIGN KEY ("kecamatan_id") REFERENCES "reg_kecamatan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
