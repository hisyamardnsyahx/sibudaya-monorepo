import { cookies } from "next/headers";
import PengaturanAkunClient from "./pengaturan-akun-client";
import { getPrimaryApiBase } from "@/app/lib/api-config";
import type { AdminAccount } from "@/app/lib/types";

async function serverApiFetch<T>(endpoint: string): Promise<T | null> {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();
  const accessToken = cookieStore.get("access_token")?.value;
  const headers: Record<string, string> = {};

  if (cookieHeader) headers.Cookie = cookieHeader;
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  try {
    const response = await fetch(`${getPrimaryApiBase()}${endpoint}`, {
      cache: "no-store",
      headers,
    });

    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

function unwrapAdminAccounts(response: AdminAccount[] | { data?: AdminAccount[] } | null): AdminAccount[] {
  if (Array.isArray(response)) return response;
  return Array.isArray(response?.data) ? response.data : [];
}

export default async function PengaturanAkunPage() {
  const adminsResponse = await serverApiFetch<AdminAccount[] | { data?: AdminAccount[] }>(
    "/admin/pengaturan-akun/admins",
  );

  return <PengaturanAkunClient initialAccounts={unwrapAdminAccounts(adminsResponse)} />;
}
