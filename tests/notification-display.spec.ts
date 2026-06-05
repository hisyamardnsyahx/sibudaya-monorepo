import { expect, test } from "@playwright/test";
import { getNotificationDisplayMessage } from "../app/lib/notification-display";

test("uses lembaga name for admin notification sender placeholder", () => {
  const message = getNotificationDisplayMessage({
    notifikasi_id: "notif-1",
    user_id: "admin-1",
    judul: "Pengajuan Baru",
    pesan: "Ada pengajuan baru dari ...",
    status_baca: false,
    created_at: "2026-06-05T00:00:00.000Z",
    nama_lembaga: "Sanggar Maju",
  });

  expect(message).toBe("Ada pengajuan baru dari Sanggar Maju");
});
