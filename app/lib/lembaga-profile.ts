import type { Lembaga } from "./types";

export function getKepalaFullName(lembaga?: Lembaga | null): string {
  const firstName = lembaga?.kepala_lembaga?.nama_depan ?? lembaga?.kepala_nama_depan ?? "";
  const lastName = lembaga?.kepala_lembaga?.nama_belakang ?? lembaga?.kepala_nama_belakang ?? "";
  return `${firstName} ${lastName}`.trim();
}

export function splitKepalaFullName(fullName: string): { nama_depan: string; nama_belakang: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return {
    nama_depan: parts[0] ?? "",
    nama_belakang: parts.slice(1).join(" "),
  };
}

export function getKepalaNik(lembaga?: Lembaga | null): string {
  return lembaga?.kepala_lembaga?.nik_ktp ?? lembaga?.kepala_nik_ktp ?? "";
}

export function getKepalaKtpPath(lembaga?: Lembaga | null): string | null {
  return lembaga?.kepala_lembaga?.file_ktp ?? lembaga?.kepala_file_ktp ?? null;
}
