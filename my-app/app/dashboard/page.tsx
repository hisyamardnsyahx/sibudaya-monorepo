import { cookies } from "next/headers";
import DashboardClient from "./dashboard-client";
import { getPrimaryApiBase } from "@/app/lib/api-config";
import type { JenisFasilitasi, Pengajuan } from "@/app/lib/types";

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

export default async function DashboardPage() {
  const [pengajuanList, fasilitasiList] = await Promise.all([
    serverApiFetch<Pengajuan[]>("/pengajuan"),
    serverApiFetch<JenisFasilitasi[]>("/fasilitasi"),
  ]);

  return (
    <DashboardClient
      initialPengajuan={Array.isArray(pengajuanList) ? pengajuanList : []}
      initialGuideFilePath={
        Array.isArray(fasilitasiList)
          ? fasilitasiList.find((item) => item.jenis_fasilitasi_id === 1)?.panduan_file ?? null
          : null
      }
    />
  );
}
