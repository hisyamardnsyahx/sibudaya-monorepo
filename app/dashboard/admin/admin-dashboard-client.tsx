"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { adminLembagaApi, adminPengajuanApi } from "@/app/lib/api";
import { withBasePath } from "@/app/lib/base-path";
import type { AdminDashboardSummary, FilterPengajuanDto, Pengajuan } from "@/app/lib/types";

type SubmissionStatus = "selesai" | "perlu_tindakan" | "perlu_revisi" | "dalam_proses" | "ditolak";

type Submission = {
  id: string;
  activityName: string;
  institutionName: string;
  category: "Fasilitasi Hibah" | "Fasilitasi Pentas";
  submittedAt: string;
  status: SubmissionStatus;
  actionHref: string;
};

type SubmissionJenisFilter = "all" | "hibah" | "pentas";

type DashboardStats = {
  nikTerdaftar: number;
  kunjunganWeb: number;
  periodeKunjungan: string;
};

type VisitMonthOption = {
  value: string;
  label: string;
  startDate?: string;
  endDate?: string;
};

const DEFAULT_DASHBOARD_STATS: DashboardStats = {
  nikTerdaftar: 0,
  kunjunganWeb: 0,
  periodeKunjungan: "Total kunjungan tercatat",
};

const INDONESIAN_MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function toDateParam(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function buildVisitMonthOptions(): VisitMonthOption[] {
  const now = new Date();
  const options: VisitMonthOption[] = [
    { value: "all", label: "Semua Bulan" },
  ];

  for (let monthOffset = 0; monthOffset < 12; monthOffset += 1) {
    const firstDay = new Date(now.getFullYear(), now.getMonth() - monthOffset, 1);
    const lastDay = new Date(firstDay.getFullYear(), firstDay.getMonth() + 1, 0);
    const value = `${firstDay.getFullYear()}-${String(firstDay.getMonth() + 1).padStart(2, "0")}`;
    options.push({
      value,
      label: `${INDONESIAN_MONTH_NAMES[firstDay.getMonth()]} ${firstDay.getFullYear()}`,
      startDate: toDateParam(firstDay),
      endDate: toDateParam(lastDay),
    });
  }

  return options;
}

function readNumber(...values: unknown[]): number | null {
  for (const value of values) {
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim() !== "") {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) return parsed;
    }
  }

  return null;
}

function pickNumber(...values: unknown[]): number {
  return readNumber(...values) ?? 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function readText(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === "string" && value.trim() !== "") return value.trim();
  }

  return null;
}

function unwrapDashboardSummary(summary: AdminDashboardSummary | { data?: unknown } | null): Record<string, unknown> | null {
  if (!isRecord(summary)) return null;
  if (isRecord(summary.data)) return summary.data;
  return summary;
}

function normalizeDashboardStats(
  summary: AdminDashboardSummary | { data?: unknown } | null,
  fallbackNikTerdaftar?: number,
): DashboardStats {
  const dashboardSummary = unwrapDashboardSummary(summary);
  if (!dashboardSummary) return DEFAULT_DASHBOARD_STATS;

  const statistik = isRecord(dashboardSummary.statistik)
    ? dashboardSummary.statistik
    : isRecord(dashboardSummary.statistics)
      ? dashboardSummary.statistics
      : {};

  return {
    nikTerdaftar: readNumber(
      statistik.nik_terdaftar,
      statistik.total_nik_terdaftar,
      statistik.total_lembaga_terdaftar,
      statistik.nikTerdaftar,
      statistik.totalNikTerdaftar,
      statistik.totalLembagaTerdaftar,
      dashboardSummary.nik_terdaftar,
      dashboardSummary.total_nik_terdaftar,
      dashboardSummary.total_lembaga_terdaftar,
      dashboardSummary.nikTerdaftar,
      dashboardSummary.totalNikTerdaftar,
      dashboardSummary.totalLembagaTerdaftar,
    ) ?? fallbackNikTerdaftar ?? 0,
    kunjunganWeb: pickNumber(
      statistik.jumlah_kunjungan_web,
      statistik.kunjungan_web,
      statistik.total_kunjungan_web,
      statistik.total_kunjungan,
      statistik.jumlah_kunjungan,
      statistik.web_visits,
      statistik.visits,
      statistik.total_visits,
      statistik.visitor_count,
      statistik.kunjunganWeb,
      statistik.totalKunjunganWeb,
      statistik.totalKunjungan,
      statistik.jumlahKunjungan,
      statistik.webVisits,
      statistik.totalVisits,
      statistik.visitorCount,
      dashboardSummary.kunjungan_web,
      dashboardSummary.total_kunjungan_web,
      dashboardSummary.total_kunjungan,
      dashboardSummary.jumlah_kunjungan,
      dashboardSummary.web_visits,
      dashboardSummary.visits,
      dashboardSummary.total_visits,
      dashboardSummary.visitor_count,
      dashboardSummary.kunjunganWeb,
      dashboardSummary.totalKunjunganWeb,
      dashboardSummary.totalKunjungan,
      dashboardSummary.jumlahKunjungan,
      dashboardSummary.webVisits,
      dashboardSummary.totalVisits,
      dashboardSummary.visitorCount,
    ),
    periodeKunjungan:
      readText(
        dashboardSummary.periode_kunjungan,
        dashboardSummary.visit_period,
        dashboardSummary.periodeKunjungan,
        dashboardSummary.visitPeriod,
        statistik.periode_kunjungan,
        statistik.visit_period,
        statistik.periodeKunjungan,
        statistik.visitPeriod,
      ) ||
      DEFAULT_DASHBOARD_STATS.periodeKunjungan,
  };
}

function hasAdminActionRequired(p: Pengajuan): boolean {
  const isHibah = p.jenis_fasilitasi_id === 2;
  const pemeriksaanSelesai = p.status_pemeriksaan === "DISETUJUI" || p.status_pemeriksaan === "SELESAI";
  const surveySelesai = p.survey_lapangan?.status === "SELESAI";
  const suratSelesai = p.surat_persetujuan?.status === "SELESAI";
  const laporanDisetujui = p.laporan_kegiatan?.status === "DISETUJUI";
  const pencairanAktifPentas = Boolean(
    !isHibah && p.pencairan_dana && p.pencairan_dana.status !== "SELESAI",
  );
  const pencairanParsial = Boolean(
    p.pencairan_dana &&
      !p.pencairan_dana.bukti_transfer &&
      (p.pencairan_dana.tanggal_pencairan || p.pencairan_dana.total_dana),
  );

  return Boolean(
    p.status_pemeriksaan === "DALAM_PROSES" ||
      (isHibah && pemeriksaanSelesai && !p.survey_lapangan) ||
      p.survey_lapangan?.status === "DALAM_PROSES" ||
      ((isHibah ? surveySelesai : pemeriksaanSelesai) && !p.surat_persetujuan) ||
      p.surat_persetujuan?.status === "DALAM_PROSES" ||
      (isHibah && suratSelesai && !p.pengiriman_sarana) ||
      p.pengiriman_sarana?.status === "DALAM_PROSES" ||
      p.laporan_kegiatan?.status === "DALAM_PROSES" ||
      (!isHibah && laporanDisetujui && !p.pencairan_dana) ||
      pencairanAktifPentas ||
      (!isHibah && pencairanParsial) ||
      p.pencairan_dana?.status === "DALAM_PROSES",
  );
}

function needsRevision(p: Pengajuan): boolean {
  return p.status !== "DITOLAK" && (p.status_pemeriksaan === "DITOLAK" || p.laporan_kegiatan?.status === "DITOLAK");
}

function mapPengajuanToSubmission(p: Pengajuan): Submission {
  const category = p.jenis_fasilitasi_id === 1 ? "Fasilitasi Pentas" as const : "Fasilitasi Hibah" as const;
  const date = new Date(p.tanggal_pengajuan);
  const submittedAt = date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

  const hasTerminalRejectedStep =
    p.survey_lapangan?.status === "DITOLAK" ||
    p.pengiriman_sarana?.status === "DITOLAK" ||
    p.pencairan_dana?.status === "DITOLAK";

  const needsAdminAction = hasAdminActionRequired(p);

  let status: SubmissionStatus = "dalam_proses";
  if (p.status === "DITOLAK" || hasTerminalRejectedStep) status = "ditolak";
  else if (p.status === "SELESAI") status = "selesai";
  else if (needsRevision(p)) status = "perlu_revisi";
  else if (needsAdminAction) status = "perlu_tindakan";

  return {
    id: p.pengajuan_id,
    activityName: p.judul_kegiatan || p.jenis_kegiatan || "Pengajuan",
    institutionName: p.lembaga_budaya?.nama_lembaga || "-",
    category,
    submittedAt,
    status,
    actionHref: `/dashboard/admin/status/${p.pengajuan_id}`,
  };
}

const statusStyles: Record<
  SubmissionStatus,
  {
    label: string;
    className: string;
  }
> = {
  selesai: {
    label: "Selesai",
    className: "bg-[rgba(114,225,40,0.16)] text-[#72e128]",
  },
  perlu_tindakan: {
    label: "Perlu Tindakan",
    className: "min-w-[101px] bg-[rgba(255,77,73,0.16)] text-[#FF4D49]",
  },
  perlu_revisi: {
    label: "Perlu Revisi",
    className: "min-w-[101px] bg-[rgba(255,77,73,0.16)] text-[#ff4d49]",
  },
  dalam_proses: {
    label: "Dalam Proses",
    className: "bg-[rgba(253,181,40,0.16)] text-[#fdb528]",
  },
  ditolak: {
    label: "Ditolak",
    className: "bg-[#c23513] text-white",
  },
};

const categoryIcons: Record<Submission["category"], { src: string; alt: string }> = {
  "Fasilitasi Pentas": {
    src: withBasePath("/figma/icon-ticket.svg"),
    alt: "Ikon kategori pentas",
  },
  "Fasilitasi Hibah": {
    src: withBasePath("/figma/shopping-bag-3-line.png"),
    alt: "Ikon kategori hibah",
  },
};

/* ───────── Icons ───────── */

function SearchIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19Z"
        stroke="rgba(38,43,67,0.4)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 21L16.65 16.65"
        stroke="rgba(38,43,67,0.4)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowUpDownIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M7 3L7 21M7 3L3 7M7 3L11 7M17 21V3M17 21L13 17M17 21L21 17"
        stroke="#c23513"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M4 6H20M7 12H17M10 18H14"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M8 2V5"
        stroke="#4a5066"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 2V5"
        stroke="#4a5066"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3 9H21"
        stroke="#4a5066"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="3" y="4" width="18" height="17" rx="2" stroke="#4a5066" strokeWidth="2" />
      <rect x="7" y="12" width="3" height="3" rx="0.5" fill="#4a5066" />
      <rect x="12" y="12" width="3" height="3" rx="0.5" fill="#4a5066" />
    </svg>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M8 8H16V16"
        stroke="#c23513"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 8L8 16"
        stroke="#c23513"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ───────── Top Stat Card Icons ───────── */

function UsersIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M17 21V19C17 16.7909 15.2091 15 13 15H5C2.79086 15 1 16.7909 1 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function UserSearchIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="10" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M10 15H6C3.79086 15 2 16.7909 2 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="17" cy="17" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M22 22L19.1 19.1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

/* ───────── Stat Card Icons ───────── */

function TotalPengajuanIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M16 21V19C16 17.9391 15.5786 16.9217 14.8284 16.1716C14.0783 15.4214 13.0609 15 12 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21"
        stroke="#c23513"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 11C10.7091 11 12.5 9.20914 12.5 7C12.5 4.79086 10.7091 3 8.5 3C6.29086 3 4.5 4.79086 4.5 7C4.5 9.20914 6.29086 11 8.5 11Z"
        stroke="#c23513"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 8V14"
        stroke="#c23513"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M23 11H17"
        stroke="#c23513"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DalamProsesIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="#fdb528" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 6V12L16 14" stroke="#fdb528" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PerluTindakanIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="#FF4D49" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 8V12" stroke="#FF4D49" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="16" r="1" fill="#FF4D49" />
    </svg>
  );
}

function SelesaiIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M22 11.08V12C21.9988 14.1564 21.3005 16.2547 20.0093 17.9818C18.7182 19.709 16.9033 20.9725 14.8354 21.5839C12.7674 22.1953 10.5573 22.1219 8.53447 21.3746C6.51168 20.6273 4.78465 19.2461 3.61096 17.4371C2.43727 15.628 1.87979 13.4881 2.02168 11.3363C2.16356 9.18455 2.99721 7.13631 4.39828 5.49706C5.79935 3.85781 7.69279 2.71537 9.79619 2.24013C11.8996 1.7649 14.1003 1.98232 16.07 2.85999"
        stroke="#72e128"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22 4L12 14.01L9 11.01"
        stroke="#72e128"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ───────── Stat Cards ───────── */

type TopStatCardProps = {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ReactNode;
  iconBgClass: string;
  iconColorClass: string;
  action?: React.ReactNode;
};

function TopStatCard({ title, value, subtitle, icon, iconBgClass, iconColorClass, action }: TopStatCardProps) {
  return (
    <div className="grid min-h-[154px] grid-cols-[minmax(0,1fr)_44px] gap-4 rounded-[10px] bg-white p-5 shadow-[0_4px_14px_0_rgba(38,43,67,0.16)]">
      <div className="flex min-w-0 flex-col">
        <div className="flex min-h-8 items-start gap-3">
          <p className="text-[14px] font-medium leading-5.5 text-[rgba(38,43,67,0.9)]">{title}</p>
        </div>
        <p className="mt-3 text-[28px] font-medium leading-9 text-[rgba(38,43,67,0.9)]">{value}</p>
        <p className="mt-1 text-[13px] leading-5 text-[rgba(38,43,67,0.7)]">{subtitle}</p>
      </div>
      <div className="flex flex-col items-end gap-3">
        <div className={`flex size-11 shrink-0 items-center justify-center rounded-lg ${iconBgClass} ${iconColorClass}`}>
          {icon}
        </div>
        {action ? <div className="h-8">{action}</div> : null}
      </div>
    </div>
  );
}

type StatCardProps = {
  icon: React.ReactNode;
  iconBgClass: string;
  value: number;
  label: string;
};

function StatCard({ icon, iconBgClass, value, label }: StatCardProps) {
  return (
    <div className="flex flex-col rounded-[10px] bg-white p-4 shadow-[0_4px_14px_0_rgba(38,43,67,0.16)] sm:p-5">
      <div className="flex items-center gap-3">
        <div className={`flex shrink-0 items-center justify-center rounded-lg p-2 ${iconBgClass}`}>
          {icon}
        </div>
        <p className="text-[24px] font-medium leading-8 text-[rgba(38,43,67,0.9)]">{value}</p>
      </div>
      <p className="mt-2 text-[14px] leading-5 text-[rgba(38,43,67,0.7)]">{label}</p>
    </div>
  );
}

/* ───────── Search & Toolbar ───────── */

function parseIndonesianDate(input: string): number {
  const monthMap: Record<string, number> = {
    januari: 0,
    februari: 1,
    maret: 2,
    april: 3,
    mei: 4,
    juni: 5,
    juli: 6,
    agustus: 7,
    september: 8,
    oktober: 9,
    november: 10,
    desember: 11,
  };

  const [dayRaw, monthRaw, yearRaw] = input.trim().split(/\s+/);
  const day = Number(dayRaw);
  const month = monthMap[monthRaw?.toLowerCase() ?? ""];
  const year = Number(yearRaw);

  if (!Number.isFinite(day) || !Number.isFinite(month) || !Number.isFinite(year)) {
    return 0;
  }

  return new Date(year, month, day).getTime();
}

function SearchAndToolbar({
  searchQuery,
  onSearchQueryChange,
  sortOrder,
  onToggleSortOrder,
  statusFilter,
  onStatusFilterChange,
  jenisFilter,
  onJenisFilterChange,
  startDate,
  onStartDateChange,
  endDate,
  onEndDateChange,
}: {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  sortOrder: "desc" | "asc";
  onToggleSortOrder: () => void;
  statusFilter: "all" | SubmissionStatus;
  onStatusFilterChange: (value: "all" | SubmissionStatus) => void;
  jenisFilter: SubmissionJenisFilter;
  onJenisFilterChange: (value: SubmissionJenisFilter) => void;
  startDate: string;
  onStartDateChange: (value: string) => void;
  endDate: string;
  onEndDateChange: (value: string) => void;
}) {
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setShowFilterMenu(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Search Input */}
      <div className="flex h-12 w-full items-center gap-2.5 rounded-lg border-2 border-[#c23513] px-4 sm:max-w-111.75">
        <SearchIcon />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchQueryChange(e.target.value)}
          placeholder="Cari bedasarkan nama"
          className="flex-1 bg-transparent text-[15px] leading-6 text-[rgba(38,43,67,0.9)] outline-none placeholder:text-[rgba(38,43,67,0.4)]"
        />
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2.5">
        {/* Terbaru Button */}
        <button
          type="button"
          onClick={onToggleSortOrder}
          className="flex items-center justify-center gap-2.5 rounded-[10px] border border-[#c23513] px-6.5 py-2 transition-colors hover:bg-[rgba(194,53,19,0.04)]"
        >
          <span className="text-[17px] font-medium capitalize leading-6.5 text-[#c23513]">Terbaru</span>
          <span className={`${sortOrder === "asc" ? "rotate-180" : ""} transition-transform`}>
            <ArrowUpDownIcon />
          </span>
        </button>

        {/* Filter Button */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowFilterMenu((v) => !v)}
            className="flex items-center justify-center gap-2.5 rounded-[10px] bg-[#c23513] px-6.5 py-2 shadow-[0_2px_6px_0_rgba(38,43,67,0.14)] transition-colors hover:bg-[#a62c10]"
          >
            <span className="text-[17px] font-medium capitalize leading-6.5 text-white">Filter</span>
            <FilterIcon />
          </button>

          {showFilterMenu ? (
            <div className="absolute right-0 top-[calc(100%+8px)] z-10 w-87.5 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-[rgba(38,43,67,0.12)] bg-white shadow-[0_14px_30px_-18px_rgba(22,35,71,0.35)]">
              <div className="space-y-0">
                <div className="px-4 py-3.5">
                  <p className="mb-2.5 text-[16px] font-medium leading-6 text-[#3c4358]">Jenis</p>
                  <div className="flex flex-wrap items-center gap-6">
                    <button
                      type="button"
                      onClick={() => onJenisFilterChange("all")}
                      className="flex items-center gap-2.5 text-[#3c4358]"
                    >
                      <span className={`flex size-4.5 items-center justify-center rounded-full border-[3px] ${jenisFilter === "all" ? "border-[#cc3e15]" : "border-[#6d7285]"}`}>
                        <span className={`size-1.5 rounded-full ${jenisFilter === "all" ? "bg-[#cc3e15]" : "bg-transparent"}`} />
                      </span>
                      <span className="text-[14px] leading-6">Semua</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onJenisFilterChange("hibah")}
                      className="flex items-center gap-2.5 text-[#3c4358]"
                    >
                      <span className={`flex size-4.5 items-center justify-center rounded-full border-[3px] ${jenisFilter === "hibah" ? "border-[#cc3e15]" : "border-[#6d7285]"}`}>
                        <span className={`size-1.5 rounded-full ${jenisFilter === "hibah" ? "bg-[#cc3e15]" : "bg-transparent"}`} />
                      </span>
                      <span className="text-[14px] leading-6">Hibah</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onJenisFilterChange("pentas")}
                      className="flex items-center gap-2.5 text-[#3c4358]"
                    >
                      <span className={`flex size-4.5 items-center justify-center rounded-full border-[3px] ${jenisFilter === "pentas" ? "border-[#cc3e15]" : "border-[#6d7285]"}`}>
                        <span className={`size-1.5 rounded-full ${jenisFilter === "pentas" ? "bg-[#cc3e15]" : "bg-transparent"}`} />
                      </span>
                      <span className="text-[14px] leading-6">Pentas</span>
                    </button>
                  </div>
                </div>

                <div className="h-px bg-[rgba(60,67,88,0.16)]" />

                <div className="px-4 py-3.5">
                  <p className="mb-2.5 text-[16px] font-medium leading-6 text-[#3c4358]">Status</p>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-2.5">
                    {[
                      { value: "all", label: "Semua", className: "bg-[rgba(109,120,141,0.16)] text-[#6d788d]" },
                      { value: "selesai", label: "Selesai", className: "bg-[rgba(114,225,40,0.2)] text-[#58be15]" },
                      { value: "dalam_proses", label: "Dalam Proses", className: "bg-[rgba(253,181,40,0.2)] text-[#eea006]" },
                      { value: "perlu_tindakan", label: "Perlu Tindakan", className: "bg-[rgba(256,226,226,100)] text-[#FF4D49]" },
                      { value: "perlu_revisi", label: "Perlu Revisi", className: "bg-[rgba(255,77,73,0.16)] text-[#ff4d49]" },
                      { value: "ditolak", label: "Ditolak", className: "bg-[#cc3e15] text-white" },
                    ].map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => onStatusFilterChange(option.value as "all" | SubmissionStatus)}
                        className="flex items-center gap-2 text-left"
                      >
                        <span className={`flex size-4.5 items-center justify-center rounded-full border-[3px] ${statusFilter === option.value ? "border-[#cc3e15]" : "border-[#6d7285]"}`}>
                          <span className={`size-1.5 rounded-full ${statusFilter === option.value ? "bg-[#cc3e15]" : "bg-transparent"}`} />
                        </span>
                        <span className={`min-w-27 rounded-[999px] px-2.5 py-1 text-center text-[13px] leading-5 ${option.className}`}>
                          {option.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="h-px bg-[rgba(60,67,88,0.16)]" />

                <div className="px-4 py-3.5">
                  <p className="mb-2.5 text-[16px] font-medium leading-6 text-[#3c4358]">Tanggal</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="relative flex h-10 items-center rounded-[10px] border border-[rgba(60,67,88,0.24)] pl-10 pr-3">
                      <span className="absolute left-4">
                        <CalendarIcon />
                      </span>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => onStartDateChange(e.target.value)}
                        className="scheme-light w-full bg-transparent text-[13px] text-[#4a5066] outline-none"
                      />
                    </label>
                    <label className="relative flex h-10 items-center rounded-[10px] border border-[rgba(60,67,88,0.24)] pl-10 pr-3">
                      <span className="absolute left-4">
                        <CalendarIcon />
                      </span>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => onEndDateChange(e.target.value)}
                        className="scheme-light w-full bg-transparent text-[13px] text-[#4a5066] outline-none"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ───────── Table ───────── */

function SubmissionHeader() {
  const headings = ["NAMA LEMBAGA", "NAMA KEGIATAN", "KATEGORI", "TANGGAL PENGAJUAN", "STATUS", "ACTIONS"];
  const widths = ["w-[190px]", "w-[210px]", "w-[170px]", "w-[190px]", "w-[130px]", "w-[80px]"];

  return (
    <div className="flex h-16 border-b border-[rgba(38,43,67,0.12)] bg-[#f5f5f7]">
      {headings.map((heading, index) => (
        <div
          key={heading}
          className={`flex items-center p-5 ${widths[index]}`}
        >
          <p className="flex-1 text-[13px] font-medium uppercase leading-6 tracking-[0.2px] text-[rgba(38,43,67,0.9)]">
            {heading}
          </p>
          <div className="h-3.5 w-0.5 bg-[rgba(38,43,67,0.12)]" />
        </div>
      ))}
    </div>
  );
}

function SubmissionRow({ submission, isLast }: { submission: Submission; isLast: boolean }) {
  const status = statusStyles[submission.status];
  const categoryIcon = categoryIcons[submission.category];

  return (
    <div className={`flex h-12.5 ${!isLast ? "border-b border-[rgba(38,43,67,0.12)]" : ""}`}>
      {/* Nama Lembaga */}
      <div className="flex w-[190px] items-center p-5">
        <p className="text-[15px] leading-5.5 text-[rgba(38,43,67,0.7)] line-clamp-2">
          {submission.institutionName}
        </p>
      </div>

      {/* Nama Kegiatan */}
      <div className="flex w-[210px] items-center p-5">
        <p className="text-[15px] font-medium leading-5.5 text-[rgba(38,43,67,0.9)] line-clamp-2">
          {submission.activityName}
        </p>
      </div>

      {/* Kategori */}
      <div className="flex w-[170px] items-center gap-3 p-5">
        <span className="flex size-7.5 shrink-0 items-center justify-center rounded-full bg-[rgba(194,53,19,0.16)]">
          <Image
            src={categoryIcon.src}
            alt={categoryIcon.alt}
            width={18}
            height={18}
            className="size-4.5"
          />
        </span>
        <p className="whitespace-nowrap text-[15px] leading-5.5 text-[rgba(38,43,67,0.9)]">
          {submission.category}
        </p>
      </div>

      {/* Tanggal Pengajuan */}
      <div className="flex w-[190px] items-center p-5">
        <p className="whitespace-nowrap text-[15px] leading-5.5 text-[rgba(38,43,67,0.7)]">
          {submission.submittedAt}
        </p>
      </div>

      {/* Status */}
      <div className="flex w-[130px] items-center p-5">
        <span
          className={`inline-flex items-center justify-center whitespace-nowrap rounded-full px-2 py-0.5 text-[13px] font-medium leading-5 ${status.className}`}
        >
          {status.label}
        </span>
      </div>

      {/* Actions */}
      <div className="flex w-[80px] items-center justify-center p-5">
        <Link
          href={submission.actionHref}
          className="inline-flex size-8.5 items-center justify-center rounded-full text-[#c23513] transition-colors hover:bg-[rgba(194,53,19,0.12)]"
          aria-label={`Lihat detail ${submission.activityName}`}
        >
          <ArrowUpRightIcon />
        </Link>
      </div>
    </div>
  );
}

function SubmissionStatusTable({ submissions }: { submissions: Submission[] }) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-[10px] bg-white shadow-[0_4px_14px_0_rgba(38,43,67,0.16)] lg:block">
        <div className="overflow-x-auto">
          <div className="min-w-[970px]">
            <SubmissionHeader />

            {submissions.length > 0 ? (
              submissions.map((submission, index) => (
                <SubmissionRow
                  key={`${submission.category}-${submission.status}-${index}`}
                  submission={submission}
                  isLast={index === submissions.length - 1}
                />
              ))
            ) : (
              <div className="px-5 py-10 text-center">
                <p className="text-[28px] font-bold leading-10.5 text-[rgba(38,43,67,0.9)]">
                  Belum Ada Pengajuan Fasilitasi
                </p>
                <p className="mx-auto mt-4 max-w-140 text-[15px] leading-5.5 text-[rgba(38,43,67,0.7)]">
                  Belum ada permohonan fasilitasi kegiatan pentas atau hibah yang diajukan oleh pemohon.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:hidden">
        {submissions.length > 0 ? (
          submissions.map((submission, index) => {
            const status = statusStyles[submission.status];
            const categoryIcon = categoryIcons[submission.category];

            return (
              <div
                key={`${submission.category}-${submission.status}-${index}-mobile`}
                className="flex flex-col rounded-[10px] bg-white p-3.5 shadow-[0_2px_6px_0_rgba(38,43,67,0.14)]"
              >
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex size-7.5 shrink-0 items-center justify-center rounded-full bg-[rgba(194,53,19,0.16)]">
                      <Image src={categoryIcon.src} alt={categoryIcon.alt} width={18} height={18} className="size-4.5" />
                    </span>
                    <p className="truncate text-[14px] font-medium leading-5 text-[rgba(38,43,67,0.9)]">{submission.category}</p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full px-2 py-0.5 text-[12px] font-medium leading-5 ${status.className}`}
                  >
                    {status.label}
                  </span>
                </div>

                <p className="mt-2.5 text-[14px] font-medium leading-5.5 text-[rgba(38,43,67,0.9)]">{submission.activityName}</p>
                <p className="mt-1 text-[13px] leading-5 text-[rgba(38,43,67,0.7)]">{submission.institutionName}</p>

                <div className="mt-2 flex items-center justify-between gap-2">
                  <p className="text-[12px] leading-5 text-[rgba(38,43,67,0.7)]">{submission.submittedAt}</p>
                  <Link
                    href={submission.actionHref}
                    className="inline-flex size-8.5 items-center justify-center rounded-full text-[#c23513] transition-colors hover:bg-[rgba(194,53,19,0.12)]"
                    aria-label={`Lihat detail ${submission.activityName}`}
                  >
                    <ArrowUpRightIcon />
                  </Link>
                </div>
              </div>
            );
          })
        ) : (
          <div className="rounded-[10px] bg-white px-4 py-8 text-center shadow-[0_2px_6px_0_rgba(38,43,67,0.14)]">
            <p className="text-[20px] font-bold leading-8 text-[rgba(38,43,67,0.9)]">
              Belum Ada Pengajuan Fasilitasi
            </p>
            <p className="mx-auto mt-3 max-w-140 text-[14px] leading-5.5 text-[rgba(38,43,67,0.7)]">
              Belum ada permohonan fasilitasi kegiatan pentas atau hibah yang diajukan oleh pemohon.
            </p>
          </div>
        )}
      </div>
    </>
  );
}

/* ───────── Main Page ───────── */

type AdminDashboardClientProps = {
  initialPengajuan: Pengajuan[];
  initialDashboardSummary: AdminDashboardSummary | { data?: unknown } | null;
  initialNikTerdaftar?: number;
};

export default function AdminDashboardClient({
  initialPengajuan,
  initialDashboardSummary,
  initialNikTerdaftar,
}: AdminDashboardClientProps) {
  const [allSubmissions, setAllSubmissions] = useState<Submission[]>(() =>
    initialPengajuan.map(mapPengajuanToSubmission),
  );
  const [dashboardStats, setDashboardStats] = useState<DashboardStats>(() =>
    normalizeDashboardStats(initialDashboardSummary, initialNikTerdaftar),
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [statusFilter, setStatusFilter] = useState<"all" | SubmissionStatus>("all");
  const [jenisFilter, setJenisFilter] = useState<SubmissionJenisFilter>("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const visitMonthOptions = useMemo(() => buildVisitMonthOptions(), []);
  const [visitMonth, setVisitMonth] = useState(visitMonthOptions[0]?.value ?? "all");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const didMountRef = useRef(false);

  const selectedVisitMonth = useMemo(
    () => visitMonthOptions.find((option) => option.value === visitMonth) ?? visitMonthOptions[0],
    [visitMonth, visitMonthOptions],
  );

  const fetchData = useCallback(() => {
    const filter: FilterPengajuanDto = {
      search: deferredSearchQuery.trim() || undefined,
      sort_order: sortOrder,
      start_date: startDate || undefined,
      end_date: endDate || undefined,
      jenis_fasilitasi_id:
        jenisFilter === "all" ? undefined : jenisFilter === "pentas" ? 1 : 2,
      status:
        statusFilter === "all" || statusFilter === "perlu_tindakan"
          ? undefined
          : statusFilter === "selesai"
            ? "SELESAI"
            : statusFilter === "ditolak"
              ? "DITOLAK"
              : "DALAM_PROSES",
    };

    Promise.allSettled([
      adminPengajuanApi.getAll(filter),
      adminPengajuanApi.getDashboard({
        sort_order: sortOrder,
        start_date: selectedVisitMonth?.startDate,
        end_date: selectedVisitMonth?.endDate,
      }),
      adminLembagaApi.getAll(),
    ])
      .then(([listResult, dashboardResult, lembagaResult]) => {
        const fallbackNikTerdaftar =
          lembagaResult.status === "fulfilled"
            ? lembagaResult.value.filter((lembaga) => lembaga.nik_lembaga || lembaga.sertifikat_nik).length
            : undefined;

        setAllSubmissions(
          listResult.status === "fulfilled"
            ? listResult.value.map(mapPengajuanToSubmission)
            : [],
        );
        setDashboardStats(
          dashboardResult.status === "fulfilled"
            ? {
                ...normalizeDashboardStats(dashboardResult.value, fallbackNikTerdaftar),
                periodeKunjungan: selectedVisitMonth?.value === "all"
                  ? "Total kunjungan tercatat"
                  : `Kunjungan ${selectedVisitMonth?.label ?? ""}`,
              }
            : {
                ...DEFAULT_DASHBOARD_STATS,
                nikTerdaftar: fallbackNikTerdaftar ?? DEFAULT_DASHBOARD_STATS.nikTerdaftar,
                periodeKunjungan: selectedVisitMonth?.value === "all"
                  ? DEFAULT_DASHBOARD_STATS.periodeKunjungan
                  : `Kunjungan ${selectedVisitMonth?.label ?? ""}`,
              },
        );
      })
      .catch(() => {
        setAllSubmissions([]);
        setDashboardStats(DEFAULT_DASHBOARD_STATS);
      });
  }, [deferredSearchQuery, endDate, jenisFilter, selectedVisitMonth, sortOrder, startDate, statusFilter]);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }

    const timeoutId = window.setTimeout(fetchData, 0);
    return () => window.clearTimeout(timeoutId);
  }, [fetchData]);

  const submissions = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const startTimestamp = startDate ? new Date(`${startDate}T00:00:00`).getTime() : null;
    const endTimestamp = endDate ? new Date(`${endDate}T23:59:59`).getTime() : null;

    const filtered = allSubmissions.filter((submission) => {
      const matchesQuery = normalizedQuery
        ? submission.activityName.toLowerCase().includes(normalizedQuery)
        : true;
      const matchesStatus = statusFilter === "all" ? true : submission.status === statusFilter;
      const isHibah = submission.category === "Fasilitasi Hibah";
      const matchesJenis = jenisFilter === "all" ? true : jenisFilter === "hibah" ? isHibah : !isHibah;
      const dateTimestamp = parseIndonesianDate(submission.submittedAt);
      const matchesStartDate = startTimestamp === null ? true : dateTimestamp >= startTimestamp;
      const matchesEndDate = endTimestamp === null ? true : dateTimestamp <= endTimestamp;

      return matchesQuery && matchesStatus && matchesJenis && matchesStartDate && matchesEndDate;
    });

    return filtered.sort((a, b) => {
      const dateA = parseIndonesianDate(a.submittedAt);
      const dateB = parseIndonesianDate(b.submittedAt);
      return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
    });
  }, [allSubmissions, searchQuery, sortOrder, statusFilter, jenisFilter, startDate, endDate]);

  const totalPengajuan = submissions.length;
  const dalamProses = submissions.filter((s) => s.status === "dalam_proses").length;
  const perluTindakan = submissions.filter((s) => s.status === "perlu_tindakan").length;
  const selesai = submissions.filter((s) => s.status === "selesai").length;

  return (
    <section className="h-full overflow-y-auto px-4 py-6 sm:px-6 lg:px-5">
      <div className="mx-auto w-full max-w-[980px] pb-10 pt-6 lg:pt-7">
        {/* Stats Cards */}
        <div className="mb-8 flex flex-col gap-6">
          {/* Top row cards */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
            <TopStatCard
              title="NIK Terdaftar"
              value={dashboardStats.nikTerdaftar}
              subtitle="Total Users"
              icon={<UsersIcon />}
              iconBgClass="bg-[rgba(194,53,19,0.16)]"
              iconColorClass="text-[#c23513]"
            />
            <TopStatCard
              title="Kunjungan Web"
              value={dashboardStats.kunjunganWeb}
              subtitle={dashboardStats.periodeKunjungan}
              icon={<UserSearchIcon />}
              iconBgClass="bg-[rgba(253,181,40,0.16)]"
              iconColorClass="text-[#fdb528]"
              action={
                <div className="relative h-8 w-[128px]">
                  <select
                    value={visitMonth}
                    onChange={(event) => setVisitMonth(event.target.value)}
                    className="h-full w-full appearance-none rounded-[8px] border border-[rgba(38,43,67,0.18)] bg-white py-0 pl-3 pr-8 text-[12px] font-medium leading-8 text-[rgba(38,43,67,0.78)] outline-none transition-colors hover:border-[#c23513] focus:border-[#c23513]"
                    aria-label="Pilih bulan kunjungan web"
                  >
                    {visitMonthOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute right-3 top-1/2 flex size-3 -translate-y-1/2 items-center justify-center text-[rgba(38,43,67,0.58)]">
                    <svg width="12" height="12" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              }
            />
          </div>

          {/* Bottom row cards */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-6">
            <StatCard
              icon={<TotalPengajuanIcon />}
              iconBgClass="bg-[rgba(194,53,19,0.16)]"
              value={totalPengajuan}
              label="Total Pengajuan"
            />
            <StatCard
              icon={<DalamProsesIcon />}
              iconBgClass="bg-[rgba(253,181,40,0.16)]"
              value={dalamProses}
              label="Dalam Proses"
            />
            <StatCard
              icon={<PerluTindakanIcon />}
              iconBgClass="bg-[rgba(256,226,226,100)]"
              value={perluTindakan}
              label="Perlu Tindakan"
            />
            <StatCard
              icon={<SelesaiIcon />}
              iconBgClass="bg-[rgba(114,225,40,0.16)]"
              value={selesai}
              label="Selesai"
            />
          </div>
        </div>

        {/* Page Header */}
        <div className="flex flex-col gap-4">
          <h1 className="text-[28px] font-bold leading-10.5 text-[rgba(38,43,67,0.9)]">
            Status Pengajuan Fasilitasi
          </h1>
          <p className="text-[13px] leading-5 text-[rgba(38,43,67,0.9)]">
            Pantau perkembangan pengajuan fasilitasi pentas dan sarana prasarana yang telah{" "}
            {" "}diajukan.
          </p>
        </div>

        {/* Search & Toolbar */}
        <div className="mt-6">
          <SearchAndToolbar
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            sortOrder={sortOrder}
            onToggleSortOrder={() =>
              setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"))
            }
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            jenisFilter={jenisFilter}
            onJenisFilterChange={setJenisFilter}
            startDate={startDate}
            onStartDateChange={setStartDate}
            endDate={endDate}
            onEndDateChange={setEndDate}
          />
        </div>

        {/* Table */}
        <div className="mt-6">
          <SubmissionStatusTable submissions={submissions} />
        </div>
      </div>
    </section>
  );
}
