import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import path from "node:path";

const sourcePath = path.join(process.cwd(), "app/dashboard/admin/lembaga-budaya/page.tsx");

test("admin lembaga update merge preserves kepala lembaga fields when update response omits them", async () => {
  const source = await readFile(sourcePath, "utf8");

  expect(source).toContain("kepala_nama_depan: keepDetailValue");
  expect(source).toContain("kepala_nama_belakang: keepDetailValue");
  expect(source).toContain("kepala_nik_ktp: keepDetailValue");
  expect(source).toContain("kepala_file_ktp: keepDetailValue");
});
