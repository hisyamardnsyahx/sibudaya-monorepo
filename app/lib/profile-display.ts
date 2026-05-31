export function formatDateWib(value?: string | null): string {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return `${date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  })} WIB`;
}

export function getFileDisplayName(path: string | null | undefined, fallbackLabel: string): string {
  return path ? fallbackLabel : "-";
}
