import { cookies } from "next/headers";
import AdminDashboardClient from "./admin-dashboard-client";
import { getPrimaryApiBase } from "@/app/lib/api-config";
import type { AdminDashboardSummary, AdminLembaga, Pengajuan } from "@/app/lib/types";

async function serverApiFetch<T>(endpoint: string): Promise<T | null> {
  const cookieHeader = (await cookies()).toString();

  try {
    const response = await fetch(`${getPrimaryApiBase()}${endpoint}`, {
      cache: "no-store",
      headers: cookieHeader ? { Cookie: cookieHeader } : undefined,
    });

    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

function unwrapPengajuanList(response: Pengajuan[] | { data?: Pengajuan[] } | null): Pengajuan[] {
  if (Array.isArray(response)) return response;
  return Array.isArray(response?.data) ? response.data : [];
}

function unwrapLembagaList(response: AdminLembaga[] | { data?: AdminLembaga[] } | null): AdminLembaga[] {
  if (Array.isArray(response)) return response;
  return Array.isArray(response?.data) ? response.data : [];
}

export default async function AdminDashboardPage() {
  const [pengajuanResponse, dashboardSummary, lembagaResponse] = await Promise.all([
    serverApiFetch<Pengajuan[] | { data?: Pengajuan[] }>("/admin/pengajuan?sort_order=desc"),
    serverApiFetch<AdminDashboardSummary | { data?: unknown }>("/admin/pengajuan/dashboard?sort_order=desc"),
    serverApiFetch<AdminLembaga[] | { data?: AdminLembaga[] }>("/admin/lembaga"),
  ]);

  const lembagaList = unwrapLembagaList(lembagaResponse);

  return (
    <AdminDashboardClient
      initialPengajuan={unwrapPengajuanList(pengajuanResponse)}
      initialDashboardSummary={dashboardSummary}
      initialNikTerdaftar={lembagaList.filter((lembaga) => lembaga.nik_lembaga || lembaga.sertifikat_nik).length}
    />
  );
}
