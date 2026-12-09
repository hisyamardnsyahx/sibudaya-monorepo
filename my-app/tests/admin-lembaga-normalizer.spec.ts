import { expect, test } from "@playwright/test";
import { normalizeAdminLembagaForTest } from "../app/lib/api";

test("normalizes admin lembaga detail kepala and users fields", () => {
  const normalized = normalizeAdminLembagaForTest({
    data: {
      lembaga_id: "lembaga-1",
      user_id: "user-1",
      nama_lembaga: "Sanggar Maju",
      jenis_kesenian: "Tari",
      alamat: "Bantul",
      created_at: "2026-06-05T00:00:00.000Z",
      users: {
        email: "kepala@example.test",
        no_telp: "081234567890",
        avatar_file: "uploads/avatars/avatar.png",
      },
      kepala_lembaga: {
        nama_depan: "Budi",
        nama_belakang: "Santoso",
        nik_ktp: "3401010101010001",
        file_ktp: "uploads/ktp/budi.png",
      },
    },
  });

  expect(normalized.email).toBe("kepala@example.test");
  expect(normalized.no_hp).toBe("081234567890");
  expect(normalized.avatar).toBe("uploads/avatars/avatar.png");
  expect(normalized.kepala_nama_depan).toBe("Budi");
  expect(normalized.kepala_nama_belakang).toBe("Santoso");
  expect(normalized.kepala_nik_ktp).toBe("3401010101010001");
  expect(normalized.kepala_file_ktp).toBe("uploads/ktp/budi.png");
});
