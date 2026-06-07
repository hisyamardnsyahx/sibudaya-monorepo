"use client";

import Link from "next/link";
import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { adminPengajuanApi, fasilitasiApi } from "@/app/lib/api";
import { createRiwayatFasilitasiWorkbook } from "@/app/lib/riwayat-fasilitasi-xlsx";
import type { FilterPengajuanDto, Pengajuan } from "@/app/lib/types";

type TabKey = "pentas" | "hibah";
type RiwayatStatus = "selesai" | "ditolak" | "perlu_revisi" | "dalam_proses";

type RiwayatRow = {
  id: string;
  kegiatan: string;
  tanggal: string;
  tanggalExport: string;
  tanggalTime: number;
  status: RiwayatStatus;
  paket: string;
  amount: number;
  note: string;
};

type ApprovedPackageCard = {
  name: string;
  count: number;
};

function CheckIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" stroke="#72e128" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" stroke="#ff4d49" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z" stroke="rgba(38,43,67,0.4)" strokeWidth="2" />
      <path d="m21 21-4.35-4.35" stroke="rgba(38,43,67,0.4)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 6h16M7 12h10M10 18h4" stroke="white" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ArrowUpDownIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 3v18M7 3 3 7M7 3l4 4M17 21V3M17 21l-4-4M17 21l4-4" stroke="#c23513" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ExportIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 15V3M12 15l-4-4M12 15l4-4M2 17v3a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-3" stroke="#c23513" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CouponIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M2 4a1 1 0 0 1 1-1h18a1 1 0 0 1 1 1v5a2 2 0 0 0 0 4v5a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-5a2 2 0 0 0 0-4V4Zm7 2v10h2V6H9Z" fill="currentColor" />
    </svg>
  );
}

function ShoppingBagIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 8V6a5 5 0 0 1 10 0v2h3a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1h3Zm2 0h6V6a3 3 0 0 0-6 0v2Zm-2 2H5v10h14V10h-2v2h-2v-2H9v2H7v-2Z" fill="currentColor" />
    </svg>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8 8h8v8M16 8l-8 8" stroke="#c23513" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function formatDate(value?: string | null): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

function formatExportDate(value?: string | null): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("id-ID", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function toNumber(value?: string | number | null): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (!value) return 0;
  return Number(String(value).replace(/[^\d.-]/g, "")) || 0;
}

function getRejectionNote(row: Pengajuan): string {
  return row.catatan_pemeriksaan?.trim()
    || row.survey_lapangan?.catatan?.trim()
    || row.surat_persetujuan?.catatan?.trim()
    || row.pengiriman_sarana?.catatan?.trim()
    || row.laporan_kegiatan?.catatan_admin?.trim()
    || "-";
}

function statusFromPengajuan(row: Pengajuan): RiwayatStatus {
  const hasTerminalRejectedStep =
    row.status === "DITOLAK" ||
    row.survey_lapangan?.status === "DITOLAK" ||
    row.pengiriman_sarana?.status === "DITOLAK" ||
    row.pencairan_dana?.status === "DITOLAK";
  const hasRevisionRequired =
    row.status !== "DITOLAK" &&
    (row.status_pemeriksaan === "DITOLAK" || row.laporan_kegiatan?.status === "DITOLAK");

  if (hasTerminalRejectedStep) return "ditolak";
  if (row.status === "SELESAI") return "selesai";
  if (hasRevisionRequired) return "perlu_revisi";
  return "dalam_proses";
}

function mapPengajuan(row: Pengajuan): RiwayatRow {
  const date = row.tanggal_pengajuan ? new Date(row.tanggal_pengajuan) : null;
  const status = statusFromPengajuan(row);
  const amount = toNumber(row.pencairan_dana?.total_dana ?? row.paket_fasilitasi?.nilai_bantuan ?? row.total_pengajuan_dana);
  return {
    id: row.pengajuan_id,
    kegiatan: row.judul_kegiatan || row.jenis_kegiatan || row.lembaga_budaya?.nama_lembaga || "Pengajuan",
    tanggal: formatDate(row.tanggal_pengajuan),
    tanggalExport: formatExportDate(row.tanggal_pengajuan),
    tanggalTime: date && !Number.isNaN(date.getTime()) ? date.getTime() : 0,
    status,
    paket: row.paket_fasilitasi?.nama_paket || "-",
    amount,
    note: status === "ditolak" || status === "perlu_revisi" ? getRejectionNote(row) : "-",
  };
}

const statusStyles: Record<RiwayatStatus, { label: string; className: string }> = {
  selesai: {
    label: "Selesai",
    className: "bg-[rgba(114,225,40,0.16)] text-[#58be15]",
  },
  ditolak: {
    label: "Ditolak",
    className: "bg-[#c23513] text-white",
  },
  perlu_revisi: {
    label: "Perlu Revisi",
    className: "bg-[rgba(255,77,73,0.16)] text-[#ff4d49]",
  },
  dalam_proses: {
    label: "Dalam Proses",
    className: "bg-[rgba(253,181,40,0.16)] text-[#eea006]",
  },
};

export default function RiwayatFasilitasiPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("pentas");
  const [rows, setRows] = useState<RiwayatRow[]>([]);
  const [approvedPackages, setApprovedPackages] = useState<ApprovedPackageCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [statusFilter, setStatusFilter] = useState<"all" | RiwayatStatus>("all");
  const deferredSearch = useDeferredValue(searchQuery);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    const jenisFasilitasiId = activeTab === "pentas" ? 1 : 2;
    const filter: FilterPengajuanDto = {
      jenis_fasilitasi_id: jenisFasilitasiId,
      search: deferredSearch.trim() || undefined,
      status:
        statusFilter === "all"
          ? undefined
          : statusFilter === "selesai"
            ? "SELESAI"
            : statusFilter === "ditolak"
              ? "DITOLAK"
              : "DALAM_PROSES",
      start_date: startDate || undefined,
      end_date: endDate || undefined,
      sort_by: "tanggal_pengajuan",
      sort_order: sortOrder,
      page: 1,
      limit: 100,
    };

    const hasDateFilter = Boolean(startDate || endDate);

    try {
      const [data, packageStats, activePackages] = await Promise.all([
        adminPengajuanApi.getAll(filter),
        adminPengajuanApi.getStatistikPaket({
          jenis_fasilitasi_id: jenisFasilitasiId,
          start_date: startDate || undefined,
          end_date: endDate || undefined,
        }),
        fasilitasiApi.getPaketByJenis(jenisFasilitasiId),
      ]);
      const statsCountByName = new Map(
        packageStats.breakdown_per_paket.map((paket) => [paket.nama_paket, paket.jumlah_disetujui]),
      );
      const statsPackages = packageStats.breakdown_per_paket.map((paket) => ({
        name: paket.nama_paket,
        count: paket.jumlah_disetujui,
      }));
      setRows(data.map(mapPengajuan));
      setApprovedPackages(
        (hasDateFilter ? statsPackages : activePackages.map((paket) => ({
          name: paket.nama_paket,
          count: statsCountByName.get(paket.nama_paket) ?? 0,
        }))),
      );
    } catch (error) {
      setRows([]);
      setApprovedPackages([]);
      setErrorMessage(error instanceof Error && error.message ? error.message : "Gagal memuat riwayat fasilitasi.");
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, deferredSearch, endDate, sortOrder, startDate, statusFilter]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => void loadData(), 0);
    return () => window.clearTimeout(timeoutId);
  }, [loadData]);

  const filteredRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const startTime = startDate ? new Date(`${startDate}T00:00:00`).getTime() : null;
    const endTime = endDate ? new Date(`${endDate}T23:59:59`).getTime() : null;

    return rows
      .filter((row) => {
        const matchesSearch = query ? row.kegiatan.toLowerCase().includes(query) || row.paket.toLowerCase().includes(query) : true;
        const matchesStatus = statusFilter === "all" ? true : row.status === statusFilter;
        const matchesStart = startTime === null ? true : row.tanggalTime >= startTime;
        const matchesEnd = endTime === null ? true : row.tanggalTime <= endTime;
        return matchesSearch && matchesStatus && matchesStart && matchesEnd;
      })
      .sort((a, b) => (sortOrder === "desc" ? b.tanggalTime - a.tanggalTime : a.tanggalTime - b.tanggalTime));
  }, [endDate, rows, searchQuery, sortOrder, startDate, statusFilter]);

  const approvedCount = filteredRows.filter((row) => row.status === "selesai").length;
  const rejectedCount = filteredRows.filter((row) => row.status === "ditolak").length;

  function exportXlsx() {
    const dateRangeLabel = startDate || endDate
      ? `${formatExportDate(startDate) === "-" ? "Semua" : formatExportDate(startDate)} - ${formatExportDate(endDate) === "-" ? "Semua" : formatExportDate(endDate)}`
      : "Semua tanggal";
    const categoryLabel = activeTab === "pentas" ? "Pengajuan Pentas" : "Pengajuan Hibah";
    const blob = createRiwayatFasilitasiWorkbook(
      filteredRows.map((row) => ({
        kegiatan: row.kegiatan,
        tanggal: row.tanggalExport,
        statusLabel: statusStyles[row.status].label,
        paket: row.paket,
        amount: row.amount,
        note: row.note,
      })),
      {
        categoryLabel,
        dateRangeLabel,
        title: `LAPORAN RIWAYAT FASILITASI ${activeTab === "pentas" ? "PENTAS" : "HIBAH"}`,
      },
    );
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `riwayat-fasilitasi-${activeTab}.xlsx`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="h-full overflow-y-auto px-4 py-6 sm:px-6">
      <div className="mx-auto w-full max-w-237.5 pb-10 pt-6 lg:pt-7">
        <div className="mb-8 flex flex-col gap-4">
          <h1 className="text-[28px] font-bold leading-10.5 text-[rgba(38,43,67,0.9)]">Riwayat Fasilitasi</h1>
          <p className="text-[13px] leading-5 text-[rgba(38,43,67,0.9)]">
            Pantau riwayat pengajuan fasilitasi pentas dan sarana prasarana dari data admin.
          </p>
        </div>

        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex w-full items-center gap-3 overflow-x-auto pb-1 sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveTab("pentas")}
              className={`flex shrink-0 items-center gap-2 rounded-lg border px-4 py-2 text-[15px] font-medium leading-[22px] transition-colors ${
                activeTab === "pentas" ? "border-[#c23513] bg-[#c23513] text-white shadow-[0_2px_6px_0_rgba(38,43,67,0.14)]" : "border-[#c23513] bg-white text-[#c23513] hover:bg-[rgba(194,53,19,0.04)]"
              }`}
            >
              <CouponIcon />
              <span>Pengajuan Pentas</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("hibah")}
              className={`flex shrink-0 items-center gap-2 rounded-lg border px-4 py-2 text-[15px] font-medium leading-[22px] transition-colors ${
                activeTab === "hibah" ? "border-[#c23513] bg-[#c23513] text-white shadow-[0_2px_6px_0_rgba(38,43,67,0.14)]" : "border-[#c23513] bg-white text-[#c23513] hover:bg-[rgba(194,53,19,0.04)]"
              }`}
            >
              <ShoppingBagIcon />
              <span>Pengajuan Hibah</span>
            </button>
          </div>
          <button
            type="button"
            onClick={exportXlsx}
            disabled={filteredRows.length === 0}
            className="flex w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-transparent bg-[#f1e4de] px-4 py-2 font-medium text-[#c23513] transition-colors hover:bg-[rgba(194,53,19,0.12)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            <ExportIcon />
            <span>Export Tabel</span>
          </button>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex h-12 w-full items-center justify-between rounded-lg border border-[rgba(38,43,67,0.12)] bg-white px-4">
            <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} className="scheme-light h-full w-full bg-transparent text-[15px] text-[rgba(38,43,67,0.9)] outline-none" />
          </label>
          <label className="flex h-12 w-full items-center justify-between rounded-lg border border-[rgba(38,43,67,0.12)] bg-white px-4">
            <input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} className="scheme-light h-full w-full bg-transparent text-[15px] text-[rgba(38,43,67,0.9)] outline-none" />
          </label>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-6">
          <div className="flex flex-col gap-2 rounded-[10px] bg-white p-5 shadow-[0_4px_14px_0_rgba(38,43,67,0.16)]">
            <div className="flex items-center gap-4">
              <div className="flex size-11 items-center justify-center rounded-lg bg-[rgba(114,225,40,0.16)]"><CheckIcon /></div>
              <p className="text-[28px] font-medium leading-9 text-[rgba(38,43,67,0.9)]">{approvedCount}</p>
            </div>
            <p className="text-[14px] leading-5 text-[rgba(38,43,67,0.7)]">Pengajuan Disetujui</p>
          </div>
          <div className="flex flex-col gap-2 rounded-[10px] bg-white p-5 shadow-[0_4px_14px_0_rgba(38,43,67,0.16)]">
            <div className="flex items-center gap-4">
              <div className="flex size-11 items-center justify-center rounded-lg bg-[rgba(255,77,73,0.16)]"><XIcon /></div>
              <p className="text-[28px] font-medium leading-9 text-[rgba(38,43,67,0.9)]">{rejectedCount}</p>
            </div>
            <p className="text-[14px] leading-5 text-[rgba(38,43,67,0.7)]">Pengajuan Ditolak</p>
          </div>
        </div>

        <div className="mb-6 rounded-[10px] bg-white p-5 shadow-[0_4px_14px_0_rgba(38,43,67,0.16)]">
          <h3 className="mb-5 text-[16px] font-medium leading-6 text-[rgba(38,43,67,0.9)]">Paket yang Disetujui</h3>
          <div className="flex flex-wrap gap-6 lg:gap-12">
            {approvedPackages.length === 0 ? (
              <p className="text-[14px] leading-5 text-[rgba(38,43,67,0.55)]">Belum ada paket disetujui untuk filter ini.</p>
            ) : approvedPackages.map((item) => (
              <div key={item.name} className="flex items-center gap-4">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[rgba(194,53,19,0.16)] text-[#c23513]"><StarIcon /></div>
                <div className="flex flex-col">
                  <p className="text-[15px] font-medium leading-[22px] text-[rgba(38,43,67,0.9)]">{item.name}</p>
                  <p className="text-[13px] leading-5 text-[rgba(38,43,67,0.7)]">{item.count} Paket</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[10px] bg-white shadow-[0_4px_14px_0_rgba(38,43,67,0.16)]">
          <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex h-12 w-full items-center gap-2.5 rounded-lg border-2 border-[#c23513] px-4 sm:max-w-111.75">
              <SearchIcon />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Cari berdasarkan nama"
                className="flex-1 bg-transparent text-[15px] leading-6 text-[rgba(38,43,67,0.9)] outline-none placeholder:text-[rgba(38,43,67,0.4)]"
              />
            </div>
            <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={() => setSortOrder((value) => (value === "desc" ? "asc" : "desc"))}
                className="flex w-full items-center justify-center gap-2.5 rounded-[10px] border border-[#c23513] px-6.5 py-2 transition-colors hover:bg-[rgba(194,53,19,0.04)] sm:w-auto"
              >
                <span className="text-[17px] font-medium capitalize leading-6.5 text-[#c23513]">{sortOrder === "desc" ? "Terbaru" : "Terlama"}</span>
                <span className={`${sortOrder === "asc" ? "rotate-180" : ""} transition-transform`}><ArrowUpDownIcon /></span>
              </button>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as "all" | RiwayatStatus)}
                className="h-11 w-full rounded-[10px] bg-[#c23513] px-4 text-[15px] font-medium text-white outline-none sm:w-auto"
                aria-label="Filter status riwayat"
              >
                <option value="all">Semua Status</option>
                <option value="selesai">Selesai</option>
                <option value="ditolak">Ditolak</option>
                <option value="perlu_revisi">Perlu Revisi</option>
                <option value="dalam_proses">Dalam Proses</option>
              </select>
              <span className="hidden rounded-[10px] bg-[#c23513] p-2.5 sm:inline-flex"><FilterIcon /></span>
            </div>
          </div>

          <div className="space-y-3 px-4 pb-4 md:hidden">
            {isLoading ? (
              <div className="rounded-lg border border-[rgba(38,43,67,0.08)] px-4 py-5 text-center text-[14px] text-[rgba(38,43,67,0.55)]">Memuat riwayat fasilitasi...</div>
            ) : errorMessage ? (
              <div className="rounded-lg border border-[rgba(255,77,73,0.16)] px-4 py-5 text-center text-[14px] text-[#ff4d49]">{errorMessage}</div>
            ) : filteredRows.length === 0 ? (
              <div className="rounded-lg border border-[rgba(38,43,67,0.08)] px-4 py-5 text-center text-[14px] text-[rgba(38,43,67,0.55)]">Belum ada riwayat fasilitasi untuk filter ini.</div>
            ) : (
              filteredRows.map((row) => {
                const status = statusStyles[row.status];
                return (
                  <article key={row.id} className="rounded-lg border border-[rgba(38,43,67,0.10)] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="break-words text-[15px] font-semibold leading-5 text-[rgba(38,43,67,0.9)]">{row.kegiatan}</p>
                        <p className="mt-1 text-[13px] leading-5 text-[rgba(38,43,67,0.55)]">{row.tanggal}</p>
                      </div>
                      <span className={`inline-flex shrink-0 items-center justify-center rounded-full px-2 py-0.5 text-[13px] font-medium leading-5 ${status.className}`}>
                        {status.label}
                      </span>
                    </div>
                    <p className="mt-3 break-words text-[13px] leading-5 text-[rgba(38,43,67,0.68)]">
                      <span className="font-medium text-[rgba(38,43,67,0.9)]">Paket Disetujui:</span> {row.paket}
                    </p>
                    <Link href={`/dashboard/admin/status/${row.id}`} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#c23513] px-4 py-2 text-[13px] font-medium text-[#c23513] transition-colors hover:bg-[rgba(194,53,19,0.04)]" aria-label={`Lihat detail ${row.kegiatan}`}>
                      Lihat detail
                      <ArrowUpRightIcon />
                    </Link>
                  </article>
                );
              })
            )}
          </div>

          <div className="hidden overflow-x-auto md:block">
            <div className="min-w-[840px] lg:min-w-237.5">
              <div className="flex h-16 border-b border-[rgba(38,43,67,0.12)] bg-[#f5f5f7]">
                {["NAMA KEGIATAN", "TANGGAL PENGAJUAN", "STATUS", "PAKET DISETUJUI", "DETAIL"].map((heading, index) => (
                  <div key={heading} className={`flex items-center p-5 ${index === 0 ? "w-[250px]" : index === 2 ? "w-[165px]" : index === 4 ? "w-[120px]" : "min-w-0 flex-1"}`}>
                    <p className={`flex-1 text-[13px] font-medium uppercase leading-6 tracking-[0.2px] text-[rgba(38,43,67,0.9)] ${index === 4 ? "text-center" : ""}`}>{heading}</p>
                    {index < 4 ? <div className="h-3.5 w-0.5 bg-[rgba(38,43,67,0.12)]" /> : null}
                  </div>
                ))}
              </div>

              {isLoading ? (
                <div className="flex h-24 items-center justify-center px-5 text-[14px] text-[rgba(38,43,67,0.55)]">Memuat riwayat fasilitasi...</div>
              ) : errorMessage ? (
                <div className="flex h-24 items-center justify-center px-5 text-center text-[14px] text-[#ff4d49]">{errorMessage}</div>
              ) : filteredRows.length === 0 ? (
                <div className="flex h-24 items-center justify-center px-5 text-[14px] text-[rgba(38,43,67,0.55)]">Belum ada riwayat fasilitasi untuk filter ini.</div>
              ) : (
                filteredRows.map((row, index) => {
                  const status = statusStyles[row.status];
                  return (
                    <div key={row.id} className={`flex h-12.5 items-center ${index < filteredRows.length - 1 ? "border-b border-[rgba(38,43,67,0.12)]" : ""}`}>
                      <div className="w-[250px] px-5">
                        <p className="truncate text-[15px] font-medium leading-5.5 text-[rgba(38,43,67,0.9)]">{row.kegiatan}</p>
                      </div>
                      <div className="min-w-0 flex-1 px-5">
                        <p className="text-[15px] leading-5.5 text-[rgba(38,43,67,0.7)]">{row.tanggal}</p>
                      </div>
                      <div className="w-[165px] px-5">
                        <span className={`inline-flex items-center justify-center whitespace-nowrap rounded-full px-2 py-0.5 text-[13px] font-medium leading-5 ${status.className}`}>
                          {status.label}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1 px-5">
                        <p className="truncate text-[15px] leading-5.5 text-[rgba(38,43,67,0.7)]">{row.paket}</p>
                      </div>
                      <div className="flex w-[120px] justify-center px-5">
                        <Link href={`/dashboard/admin/status/${row.id}`} className="inline-flex size-8.5 items-center justify-center rounded-full text-[#c23513] transition-colors hover:bg-[rgba(194,53,19,0.12)]" aria-label={`Lihat detail ${row.kegiatan}`}>
                          <ArrowUpRightIcon />
                        </Link>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
