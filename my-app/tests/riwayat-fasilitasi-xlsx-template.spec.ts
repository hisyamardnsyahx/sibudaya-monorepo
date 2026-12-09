import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import path from "node:path";

const appRoot = process.cwd();

test("riwayat fasilitasi XLSX template does not include ID Pengajuan column", async () => {
  const source = await readFile(path.join(appRoot, "app/lib/riwayat-fasilitasi-xlsx.ts"), "utf8");

  expect(source).not.toContain("ID Pengajuan");
  expect(source).not.toContain("row.id");
});

test("riwayat fasilitasi export rows do not map pengajuan id into workbook data", async () => {
  const source = await readFile(path.join(appRoot, "app/dashboard/admin/riwayat-fasilitasi/page.tsx"), "utf8");

  expect(source).not.toContain("id: row.id");
});
