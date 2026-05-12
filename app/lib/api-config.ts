export const DEFAULT_API_BASE = "http://103.247.8.141/api/v1";
export const DEFAULT_API_PROXY_BASE = "/api/v1";

export function normalizeApiBase(value?: string | null): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  return trimmed.replace(/\/$/, "");
}

export function getPrimaryApiBase(): string {
  if (typeof window !== "undefined") {
    return normalizeApiBase(process.env.NEXT_PUBLIC_API_PROXY_BASE) ?? DEFAULT_API_PROXY_BASE;
  }

  return normalizeApiBase(process.env.NEXT_PUBLIC_API_URL) ?? DEFAULT_API_BASE;
}

export function getApiBaseCandidates(options: { includeInternal?: boolean } = {}): string[] {
  if (typeof window !== "undefined") {
    return [getPrimaryApiBase()];
  }

  const configured = [
    options.includeInternal ? process.env.INTERNAL_API_URL : null,
    process.env.NEXT_PUBLIC_API_URL,
    DEFAULT_API_BASE,
  ]
    .map(normalizeApiBase)
    .filter((value): value is string => Boolean(value));

  return [...new Set(configured)];
}
