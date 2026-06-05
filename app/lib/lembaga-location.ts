import { displayDiyRegionValue } from "./diy-wilayah";

type LembagaLocationSource = {
  alamat?: string | null;
  provinsi?: string | null;
  kabupaten_kota?: string | null;
  kecamatan?: string | null;
  kelurahan_desa?: string | null;
  kode_pos?: string | null;
};

function clean(value?: string | null): string {
  return value?.trim() ?? "";
}

function unique(values: string[]): string[] {
  const seen = new Set<string>();
  return values.filter((value) => {
    const key = value.toLowerCase();
    if (!value || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function formatLembagaLocation(lembaga?: LembagaLocationSource | null): string {
  if (!lembaga) return "-";

  const parts = unique([
    clean(lembaga.alamat),
    displayDiyRegionValue("kelurahan_desa", lembaga.kelurahan_desa),
    displayDiyRegionValue("kecamatan", lembaga.kecamatan),
    displayDiyRegionValue("kabupaten_kota", lembaga.kabupaten_kota),
    displayDiyRegionValue("provinsi", lembaga.provinsi),
    clean(lembaga.kode_pos),
  ]);

  return parts.length > 0 ? parts.join(", ") : "-";
}
