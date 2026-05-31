import type { AdminLembaga, Lembaga } from "./types";

type LembagaFileSource = Pick<Lembaga | AdminLembaga, "sertifikat_file" | "sertifikat_nik">;

export function getCurrentSertifikatPath(lembaga?: LembagaFileSource | null): string | null {
  return lembaga?.sertifikat_file || lembaga?.sertifikat_nik?.file_path || null;
}
