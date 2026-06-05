import type { Notifikasi } from "./types";

type NotificationDisplaySource = Notifikasi & {
  nama_lembaga?: string | null;
  lembaga?: { nama_lembaga?: string | null; nama?: string | null } | null;
  lembaga_budaya?: { nama_lembaga?: string | null; nama?: string | null } | null;
  pengajuan?: {
    nama_lembaga?: string | null;
    lembaga?: { nama_lembaga?: string | null; nama?: string | null } | null;
    lembaga_budaya?: { nama_lembaga?: string | null; nama?: string | null } | null;
  } | null;
};

function clean(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function getNotificationLembagaName(item: NotificationDisplaySource) {
  return (
    clean(item.nama_lembaga) ||
    clean(item.lembaga?.nama_lembaga) ||
    clean(item.lembaga?.nama) ||
    clean(item.lembaga_budaya?.nama_lembaga) ||
    clean(item.lembaga_budaya?.nama) ||
    clean(item.pengajuan?.nama_lembaga) ||
    clean(item.pengajuan?.lembaga?.nama_lembaga) ||
    clean(item.pengajuan?.lembaga?.nama) ||
    clean(item.pengajuan?.lembaga_budaya?.nama_lembaga) ||
    clean(item.pengajuan?.lembaga_budaya?.nama)
  );
}

export function getNotificationDisplayMessage(item: NotificationDisplaySource) {
  const message = item.pesan ?? "";
  const lembagaName = getNotificationLembagaName(item);

  if (!lembagaName) return message;

  return message.replace(/dari\s*\.\.\./i, `dari ${lembagaName}`);
}
