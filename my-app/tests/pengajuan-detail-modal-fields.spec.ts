import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import path from "node:path";

const appRoot = process.cwd();

const requiredLabels = [
  "Paket Fasilitasi",
  "Email Penerima",
  "No. HP Penerima",
  "Provinsi",
  "Kabupaten / Kota",
  "Kecamatan",
  "Kelurahan / Desa",
  "Kode Pos",
  "Email Pengajuan",
  "No. HP Pengajuan",
  "Alamat Lembaga",
  "email_pic",
  "no_hp_pic",
  "lembaga_budaya?.provinsi",
  "lembaga_budaya?.kabupaten_kota",
  "lembaga_budaya?.kecamatan",
  "lembaga_budaya?.kelurahan_desa",
  "lembaga_budaya?.kode_pos",
  "Total Dana Diajukan",
  "Nama Bank",
  "Nomor Rekening",
  "Nama Pemegang Rekening",
];

for (const pagePath of [
  "app/dashboard/status/[id]/page.tsx",
  "app/dashboard/admin/status/[id]/page.tsx",
]) {
  test(`${pagePath} renders all submitted pengajuan fields in detail modal`, async () => {
    const source = await readFile(path.join(appRoot, pagePath), "utf8");

    for (const label of requiredLabels) {
      expect(source).toContain(label);
    }

    expect(source).toContain('<DataRow label="Email Penerima" value={firstNonEmpty(data.email_penerima, data.email_pic)} />');
    expect(source).toContain('<DataRow label="No. HP Penerima" value={firstNonEmpty(data.no_hp_penerima, data.no_hp_pic)} />');
  });
}
