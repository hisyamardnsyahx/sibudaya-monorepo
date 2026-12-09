import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { buildApprovedPackages } from "../app/lib/riwayat-approved-packages";

const appRoot = process.cwd();

const rows = [
  { status: "selesai", paket: "Paket A" },
  { status: "selesai", paket: "Paket A" },
  { status: "selesai", paket: "Paket Lama" },
  { status: "ditolak", paket: "Paket B" },
] as const;

test("default card shows active setting packages with approved counts", () => {
  expect(
    buildApprovedPackages({
      rows,
      activePackageNames: ["Paket A", "Paket B", "Paket E"],
      hasDateFilter: false,
    }),
  ).toEqual([
    { name: "Paket A", count: 2 },
    { name: "Paket B", count: 0 },
    { name: "Paket E", count: 0 },
  ]);
});

test("date-filtered card keeps historical package names from approved rows", () => {
  expect(
    buildApprovedPackages({
      rows,
      activePackageNames: ["Paket A", "Paket B", "Paket E"],
      hasDateFilter: true,
    }),
  ).toEqual([
    { name: "Paket A", count: 2 },
    { name: "Paket Lama", count: 1 },
  ]);
});

test("riwayat fasilitasi page does not use hard-coded package fallback names", async () => {
  const source = await readFile(path.join(appRoot, "app/dashboard/admin/riwayat-fasilitasi/page.tsx"), "utf8");

  expect(source).not.toContain("defaultApprovedPackageNames");
  expect(source).not.toContain("Pembinaan");
  expect(source).not.toContain("[\"Pembinaan\", \"Paket A\", \"Paket B\", \"Paket C\", \"Paket D\"]");
});

test("riwayat fasilitasi page loads package card counts from statistics and active defaults from settings", async () => {
  const source = await readFile(path.join(appRoot, "app/dashboard/admin/riwayat-fasilitasi/page.tsx"), "utf8");

  expect(source).toContain("adminPengajuanApi.getStatistikPaket");
  expect(source).toContain("fasilitasiApi.getPaketByJenis(jenisFasilitasiId)");
  expect(source).not.toContain("adminFasilitasiApi.getKuotaByJenis(jenisFasilitasiId)");
  expect(source).toContain("hasDateFilter ? statsPackages : activePackages");
});

test("admin pengajuan api exposes statistik paket endpoint with date filters", async () => {
  const source = await readFile(path.join(appRoot, "app/lib/api.ts"), "utf8");

  expect(source).toContain("getStatistikPaket(filter?: FilterPengajuanDto)");
  expect(source).toContain("/admin/pengajuan/statistik/paket");
  expect(source).toContain("/admin/fasilitasi/${jenisFasilitasiId}/kuota");
  expect(source).not.toContain("getKuotaByJenis(jenisFasilitasiId: number): Promise<PaketFasilitasi[]> {\n    return apiFetch<PaketFasilitasi[]>(`/admin/fasilitasi/${jenisFasilitasiId}/paket`);");
});
