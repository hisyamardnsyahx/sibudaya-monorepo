UPDATE "paket_fasilitasi"
SET "frekuensi_pengajuan" = 'SEKALI_SETAHUN'
WHERE "jenis_fasilitasi_id" = 1
  AND lower("nama_paket") IN ('pembinaan', 'pembinaan sanggar', 'paket a', 'a', 'paket b', 'b');

UPDATE "paket_fasilitasi"
SET "frekuensi_pengajuan" = 'BERKALI_KALI'
WHERE "jenis_fasilitasi_id" = 1
  AND lower("nama_paket") IN ('paket c', 'c', 'paket d', 'd', 'pentas seni');
