const configuredBasePath = process.env.NEXT_PUBLIC_BASE_PATH?.replace(/\/$/, "") ?? "";

export function withBasePath(path: string): string {
  if (!path || /^https?:\/\//i.test(path) || path.startsWith("blob:") || path.startsWith("data:")) {
    return path;
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  if (!configuredBasePath || normalizedPath === configuredBasePath || normalizedPath.startsWith(`${configuredBasePath}/`)) {
    return normalizedPath;
  }

  return `${configuredBasePath}${normalizedPath}`;
}
