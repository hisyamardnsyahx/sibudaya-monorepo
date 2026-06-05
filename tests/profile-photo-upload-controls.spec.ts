import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import path from "node:path";

const appRoot = process.cwd();

test("admin account detail does not expose profile photo upload control", async () => {
  const source = await readFile(path.join(appRoot, "app/dashboard/admin/pengaturan-akun/pengaturan-akun-client.tsx"), "utf8");

  expect(source).not.toContain("Upload New Photo");
  expect(source).not.toContain("CameraIcon /> Upload");
});

test("admin lembaga detail does not expose avatar upload control", async () => {
  const source = await readFile(path.join(appRoot, "app/dashboard/admin/lembaga-budaya/page.tsx"), "utf8");

  expect(source).not.toContain("Ubah avatar lembaga");
  expect(source).not.toContain("avatarInputRef");
  expect(source).not.toContain("uploadAvatar");
});
