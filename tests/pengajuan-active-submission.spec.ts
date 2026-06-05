import { expect, test } from "@playwright/test";
import { hasActiveSubmissionForJenis } from "../app/lib/pengajuan-active-submission";
import type { Pengajuan } from "../app/lib/types";

function pengajuan(jenisFasilitasiId: number, status: string): Pengajuan {
  return {
    pengajuan_id: `${jenisFasilitasiId}-${status}`,
    lembaga_id: "lembaga-1",
    jenis_fasilitasi_id: jenisFasilitasiId,
    paket_id: null,
    jenis_kegiatan: null,
    judul_kegiatan: null,
    tujuan_kegiatan: null,
    lokasi_kegiatan: null,
    tanggal_mulai: null,
    tanggal_selesai: null,
    total_pengajuan_dana: null,
    nama_bank: null,
    nomor_rekening: null,
    nama_pemegang_rekening: null,
    nama_penerima: null,
    alamat_pengiriman: null,
    provinsi: null,
    kabupaten_kota: null,
    kecamatan: null,
    kelurahan_desa: null,
    kode_pos: null,
    proposal_file: "proposal.pdf",
    sertifikat_nik_file: null,
    status,
    status_pemeriksaan: "DALAM_PROSES",
    catatan_pemeriksaan: null,
    surat_penolakan_file: null,
    tanggal_pengajuan: "2026-06-05T00:00:00.000Z",
  };
}

test("detects active submission only for the selected fasilitasi type", () => {
  const submissions = [
    pengajuan(1, "DALAM_PROSES"),
    pengajuan(2, "SELESAI"),
  ];

  expect(hasActiveSubmissionForJenis(submissions, 1)).toBe(true);
  expect(hasActiveSubmissionForJenis(submissions, 2)).toBe(false);
});

test("ignores rejected submissions when checking active submissions", () => {
  expect(hasActiveSubmissionForJenis([pengajuan(2, "DITOLAK")], 2)).toBe(false);
});
