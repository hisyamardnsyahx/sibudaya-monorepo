import { getPrimaryApiBase } from "./api-config";

export function buildProtectedFileUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;

  const apiBase = getPrimaryApiBase();
  const normalized = path.replace(/^\//, "");

  if (!normalized.startsWith("uploads/")) {
    return `${apiBase.replace(/\/$/, "")}/${normalized}`;
  }

  const parts = normalized.split("/");
  if (parts.length < 3) {
    return `${apiBase.replace(/\/$/, "")}/${normalized}`;
  }

  const category = encodeURIComponent(parts[1]);
  const filename = encodeURIComponent(parts[parts.length - 1]);
  return `${apiBase.replace(/\/$/, "")}/files/${category}/${filename}`;
}
