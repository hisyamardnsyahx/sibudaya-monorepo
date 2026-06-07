ALTER TABLE "paket_fasilitasi"
ADD COLUMN "created_at" TIMESTAMP(3);

UPDATE "paket_fasilitasi" p
SET "created_at" = COALESCE(
  (
    SELECT MIN(pg."tanggal_pengajuan")
    FROM "pengajuan" pg
    WHERE pg."paket_id" = p."paket_id"
  ),
  CURRENT_TIMESTAMP
);

ALTER TABLE "paket_fasilitasi"
ALTER COLUMN "created_at" SET NOT NULL,
ALTER COLUMN "created_at" SET DEFAULT CURRENT_TIMESTAMP;
