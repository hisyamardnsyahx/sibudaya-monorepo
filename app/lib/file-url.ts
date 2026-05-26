import { getPrimaryApiBase } from "./api-config";
import { getAccessToken } from "./api";
import { withBasePath } from "./base-path";

export function buildProtectedFileUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;

  const apiBase = getPrimaryApiBase();
  // Ensure we don't accidentally double the apiBase if the path already starts with it
  if (path.startsWith(apiBase)) {
    return path;
  }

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

export async function fetchProtectedFileObjectUrl(path: string): Promise<string> {
  let url = path;
  if (!/^https?:\/\//i.test(path)) {
    const apiBase = getPrimaryApiBase();
    if (path.startsWith(apiBase)) {
      url = path;
    } else if (path.startsWith("/api/")) {
      url = withBasePath(path);
    } else {
      url = buildProtectedFileUrl(path);
    }
  }

  const token = getAccessToken();
  const response = await fetch(url, {
    credentials: "include",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    const message =
      payload && typeof payload === "object" && "message" in payload
        ? String(payload.message)
        : "Gagal membuka file.";
    throw new Error(message);
  }

  return URL.createObjectURL(await response.blob());
}

export async function openProtectedFile(path: string): Promise<void> {
  const openedWindow = window.open("", "_blank", "noopener,noreferrer");
  const objectUrl = await fetchProtectedFileObjectUrl(path);

  if (openedWindow) {
    openedWindow.location.href = objectUrl;
  } else {
    window.open(objectUrl, "_blank", "noopener,noreferrer");
  }

  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
}
