"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { pengajuanApi, fasilitasiApi } from "@/app/lib/api";
import { withBasePath } from "@/app/lib/base-path";
import { fetchProtectedFileObjectUrl } from "@/app/lib/file-url";
import { FilePreviewModal, FilePreviewPill, SelectedFileBadge, releaseFilePreview, type FilePreviewState } from "@/app/dashboard/components/file-preview";
import { pdfUploadValidation, validateUploadFile } from "@/app/lib/file-validation";
import { useToast } from "@/app/lib/toast-context";
import { displayDiyRegionValue, type DiyRegionLevel } from "@/app/lib/diy-wilayah";
import type { Pengajuan } from "@/app/lib/types";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type TimelineStatus = "completed" | "in_progress" | "locked" | "revision" | "rejected";

type TimelineStep = {
  title: string;
  description: string;
  status: TimelineStatus;
  detailsTitle?: string;
  details?: string[];
  attachmentLabel?: string;
  attachmentFile?: string;
  scheduledDate?: string;
  canUploadLaporan?: boolean;
  canUploadProposalRevision?: boolean;
  revisionAttachmentFile?: string;
  revisionAttachmentPath?: string;
  attachmentPath?: string;
};

/* ------------------------------------------------------------------ */
/*  Timeline builder                                                   */
/* ------------------------------------------------------------------ */

function buildPentasTimeline(p: Pengajuan): TimelineStep[] {
  const steps: TimelineStep[] = [];
  const isTerminalRejected = p.status === "DITOLAK";

  // Step 1: Pengajuan - always completed once it exists
  steps.push({
    title: "Pengajuan Data Pendaftaran",
    description: "Data awal lembaga dan jenis fasilitas pentas telah berhasil diajukan.",
    status: "completed",
  });

  // Step 2: Pemeriksaan
  const pemeriksaanStatus = mapSubStatus(p.status_pemeriksaan, p.status);
  steps.push({
    title: "Pemeriksaan Data oleh Admin dan Penetapan Paket Fasilitas",
    description:
      pemeriksaanStatus === "completed"
        ? "Data dan dokumen pengajuan telah diverifikasi dan dinyatakan sesuai ketentuan."
        : pemeriksaanStatus === "rejected"
          ? `Pengajuan ditolak. ${p.catatan_pemeriksaan?.trim() || "Tidak ada alasan penolakan."}`
          : pemeriksaanStatus === "revision"
            ? `Pengajuan perlu revisi. ${p.catatan_pemeriksaan?.trim() || "Tidak ada catatan revisi."}`
          : "Data pendaftaran telah berhasil dikirim dan sedang diperiksa oleh Admin Dinas Kebudayaan DIY untuk memastikan kelengkapan dan kesesuaian data.",
    status: pemeriksaanStatus,
    detailsTitle: pemeriksaanStatus === "completed" && p.paket_fasilitasi ? "Detail paket yang selesai diverifikasi:" : undefined,
    details:
      pemeriksaanStatus === "completed" && p.paket_fasilitasi
        ? [
            `Nama Paket: ${p.paket_fasilitasi.nama_paket}`,
            ...(p.paket_fasilitasi.nilai_bantuan ? [`Nilai Bantuan: Rp ${Number(p.paket_fasilitasi.nilai_bantuan).toLocaleString("id-ID")}`] : []),
          ]
        : undefined,
    canUploadProposalRevision: pemeriksaanStatus === "revision" && p.status !== "DITOLAK",
    revisionAttachmentFile:
      pemeriksaanStatus === "revision" && p.surat_penolakan_file ? extractFilename(p.surat_penolakan_file) : undefined,
    revisionAttachmentPath: pemeriksaanStatus === "revision" ? p.surat_penolakan_file ?? undefined : undefined,
  });

  if (isTerminalRejected && pemeriksaanStatus === "rejected") return steps;

  // Step 3: Surat Persetujuan
  const suratStatus = p.surat_persetujuan ? mapSubStatus(p.surat_persetujuan.status, p.status) : deriveLockedOrNext(pemeriksaanStatus);
  steps.push({
    title: "Pengisian dan Penandatangan Surat Persetujuan",
    description:
      suratStatus === "completed"
        ? "Surat persetujuan telah diterima dan dikonfirmasi di Kantor Dinas Kebudayaan DIY."
        : suratStatus === "rejected"
          ? `Surat persetujuan ditolak. ${p.surat_persetujuan?.catatan?.trim() || "Tidak ada alasan penolakan."}`
        : !p.surat_persetujuan?.file_path
          ? "Surat persetujuan belum diunggah oleh admin. Silakan tunggu hingga dokumen tersedia."
          : "Surat persetujuan telah diterbitkan. Pemohon wajib mengunduh surat persetujuan dan melakukan penandatanganan secara langsung di Kantor Dinas Kebudayaan DIY.",
    status: suratStatus,
    attachmentLabel: p.surat_persetujuan?.file_path ? "Surat Persetujuan:" : undefined,
    attachmentFile: p.surat_persetujuan?.file_path ? extractFilename(p.surat_persetujuan.file_path) : undefined,
    attachmentPath: p.surat_persetujuan?.file_path ?? undefined,
  });

  // Step 4: Pelaporan Kegiatan
  const laporanStatus = p.laporan_kegiatan ? mapSubStatus(p.laporan_kegiatan.status, p.status) : deriveLockedOrNext(suratStatus);
  steps.push({
    title: "Pelaporan Kegiatan",
    description:
      laporanStatus === "completed"
        ? "Laporan kegiatan telah diverifikasi dan dinyatakan sesuai ketentuan."
        : laporanStatus === "rejected"
          ? `Laporan ditolak. ${p.laporan_kegiatan?.catatan_admin?.trim() || "Tidak ada alasan penolakan."}`
          : laporanStatus === "revision"
            ? `Laporan perlu revisi. ${p.laporan_kegiatan?.catatan_admin?.trim() || "Tidak ada catatan revisi."}`
          : "Silakan unggah laporan dan dokumentasi kegiatan setelah pelaksanaan kegiatan selesai.",
    status: laporanStatus,
    canUploadLaporan:
      !isTerminalRejected &&
      (laporanStatus === "revision" || (laporanStatus === "in_progress" && !p.laporan_kegiatan?.file_laporan)),
    revisionAttachmentFile:
      laporanStatus === "revision" && p.surat_penolakan_file ? extractFilename(p.surat_penolakan_file) : undefined,
    revisionAttachmentPath: laporanStatus === "revision" ? p.surat_penolakan_file ?? undefined : undefined,
    attachmentLabel: p.laporan_kegiatan?.file_laporan ? "Hasil Laporan:" : undefined,
    attachmentFile: p.laporan_kegiatan?.file_laporan ? extractFilename(p.laporan_kegiatan.file_laporan) : undefined,
    attachmentPath: p.laporan_kegiatan?.file_laporan ?? undefined,
  });

  // Step 5: Pencairan Dana
  const pencairanStatus = p.pencairan_dana ? mapSubStatus(p.pencairan_dana.status, p.status) : deriveLockedOrNext(laporanStatus);
  steps.push({
    title: "Pencairan Dana",
    description:
      pencairanStatus === "completed"
        ? "Dana fasilitasi telah dicairkan ke rekening lembaga budaya yang terdaftar."
        : "Proses pencairan dana sedang berlangsung ke rekening lembaga budaya yang terdaftar.",
    status: pencairanStatus,
    details:
      pencairanStatus === "completed" || pencairanStatus === "in_progress"
        ? [
            `Nomor Rekening: ${p.nomor_rekening ?? "-"}`,
            `Nama Pemegang Rekening: ${p.nama_pemegang_rekening ?? "-"}`,
          ]
        : undefined,
    attachmentLabel: p.pencairan_dana?.bukti_transfer ? "Bukti Pencairan:" : undefined,
    attachmentFile: p.pencairan_dana?.bukti_transfer ? extractFilename(p.pencairan_dana.bukti_transfer) : undefined,
    attachmentPath: p.pencairan_dana?.bukti_transfer ?? undefined,
  });

  return steps;
}

function buildHibahTimeline(p: Pengajuan): TimelineStep[] {
  const steps: TimelineStep[] = [];
  const isTerminalRejected = p.status === "DITOLAK";

  // Step 1: Pengisian Data
  steps.push({
    title: "Pengisian Data Pendaftaran",
    description: "Data awal lembaga dan jenis fasilitas hibah telah berhasil diajukan.",
    status: "completed",
  });

  // Step 2: Pemeriksaan
  const pemeriksaanStatus = mapSubStatus(p.status_pemeriksaan, p.status);
  steps.push({
    title: "Pemeriksaan Data oleh Admin",
    description:
      pemeriksaanStatus === "completed"
        ? "Data dan dokumen pengajuan telah diverifikasi dan dinyatakan sesuai ketentuan."
        : pemeriksaanStatus === "rejected"
          ? `Pengajuan ditolak. ${p.catatan_pemeriksaan?.trim() || "Tidak ada alasan penolakan."}`
          : pemeriksaanStatus === "revision"
            ? `Pengajuan perlu revisi. ${p.catatan_pemeriksaan?.trim() || "Tidak ada catatan revisi."}`
          : "Data pendaftaran telah berhasil dikirim. Menunggu verifikasi oleh pihak Admin.",
    status: pemeriksaanStatus,
    canUploadProposalRevision: pemeriksaanStatus === "revision" && p.status !== "DITOLAK",
    revisionAttachmentFile:
      pemeriksaanStatus === "revision" && p.surat_penolakan_file ? extractFilename(p.surat_penolakan_file) : undefined,
    revisionAttachmentPath: pemeriksaanStatus === "revision" ? p.surat_penolakan_file ?? undefined : undefined,
  });

  if (isTerminalRejected && pemeriksaanStatus === "rejected") return steps;

  // Step 3: Survey Lapangan
  const surveyStatus = p.survey_lapangan ? mapSubStatus(p.survey_lapangan.status, p.status) : deriveLockedOrNext(pemeriksaanStatus);
  steps.push({
    title: "Survey Lapangan Oleh Pihak Dinas Kebudayaan",
    description:
      surveyStatus === "completed"
        ? "Survey lapangan telah selesai dilakukan oleh pihak Dinas Kebudayaan DIY."
        : surveyStatus === "rejected"
          ? `Survey lapangan ditolak. ${p.survey_lapangan?.catatan?.trim() || "Tidak ada alasan penolakan."}`
        : "Pihak Dinas Kebudayaan DIY akan melakukan survey lapangan sesuai lokasi yang sudah kirim pada tahap sebelumnya pada:",
    status: surveyStatus,
    scheduledDate: p.survey_lapangan?.tanggal_survey
      ? formatDate(p.survey_lapangan.tanggal_survey)
      : undefined,
  });

  const rejectedAtSurvey = p.status === "DITOLAK" && surveyStatus === "rejected";
  if (rejectedAtSurvey) return steps;

  // Step 4: Surat Persetujuan
  const suratStatus = p.surat_persetujuan ? mapSubStatus(p.surat_persetujuan.status, p.status) : deriveLockedOrNext(surveyStatus);
  steps.push({
    title: "Pengisian dan Penandatangan Surat Persetujuan",
    description:
      suratStatus === "completed"
        ? "Surat persetujuan telah diterima dan dikonfirmasi di Kantor Dinas Kebudayaan DIY."
        : suratStatus === "rejected"
          ? `Surat persetujuan ditolak. ${p.surat_persetujuan?.catatan?.trim() || "Tidak ada alasan penolakan."}`
        : !p.surat_persetujuan?.file_path
          ? "Surat persetujuan belum diunggah oleh admin. Silakan tunggu hingga dokumen tersedia."
          : "Surat persetujuan telah diterbitkan. Pemohon wajib mengunduh surat persetujuan dan melakukan penandatanganan secara langsung di Kantor Dinas Kebudayaan DIY.",
    status: suratStatus,
    attachmentLabel: p.surat_persetujuan?.file_path ? "Surat Persetujuan:" : undefined,
    attachmentFile: p.surat_persetujuan?.file_path ? extractFilename(p.surat_persetujuan.file_path) : undefined,
    attachmentPath: p.surat_persetujuan?.file_path ?? undefined,
  });

  // Step 5: Pengiriman Sarana Prasarana
  const pengirimanStatus = p.pengiriman_sarana ? mapSubStatus(p.pengiriman_sarana.status, p.status) : deriveLockedOrNext(suratStatus);
  steps.push({
    title: "Pengiriman Sarana Prasarana",
    description:
      pengirimanStatus === "completed"
        ? "Fasilitas hibah telah dikirim oleh Dinas Kebudayaan DIY ke alamat yang terdaftar."
        : pengirimanStatus === "rejected"
          ? `Pengiriman sarana ditolak. ${p.pengiriman_sarana?.catatan?.trim() || "Tidak ada alasan penolakan."}`
        : "Proses penyiapan dan pengiriman sarana dan prasarana sedang dilakukan oleh Dinas Kebudayaan DIY dan akan segera dikirim ke:",
    status: pengirimanStatus,
    details:
      pengirimanStatus === "in_progress"
        ? [
            `Nama Penerima: ${p.nama_penerima ?? "-"}`,
            `Alamat: ${[
              p.alamat_pengiriman,
              p.kelurahan_desa,
              p.kecamatan,
              p.kabupaten_kota,
              p.provinsi,
              p.kode_pos,
            ]
              .filter(Boolean)
              .join(", ") || "-"}`,
          ]
        : undefined,
    attachmentLabel: p.pengiriman_sarana?.bukti_pengiriman ? "Bukti Pengiriman:" : undefined,
    attachmentFile: p.pengiriman_sarana?.bukti_pengiriman ? extractFilename(p.pengiriman_sarana.bukti_pengiriman) : undefined,
    attachmentPath: p.pengiriman_sarana?.bukti_pengiriman ?? undefined,
  });

  // Step 6: Pelaporan Kegiatan
  const laporanStatus = p.laporan_kegiatan ? mapSubStatus(p.laporan_kegiatan.status, p.status) : deriveLockedOrNext(pengirimanStatus);
  steps.push({
    title: "Pelaporan Kegiatan",
    description:
      laporanStatus === "completed"
        ? "Laporan kegiatan telah diverifikasi dan dinyatakan sesuai ketentuan."
        : laporanStatus === "rejected"
          ? `Laporan ditolak. ${p.laporan_kegiatan?.catatan_admin?.trim() || "Tidak ada alasan penolakan."}`
          : laporanStatus === "revision"
            ? `Laporan perlu revisi. ${p.laporan_kegiatan?.catatan_admin?.trim() || "Tidak ada catatan revisi."}`
          : "Silakan unggah laporan dan dokumentasi kegiatan setelah pelaksanaan kegiatan selesai.",
    status: laporanStatus,
    canUploadLaporan:
      !isTerminalRejected &&
      (laporanStatus === "revision" || (laporanStatus === "in_progress" && !p.laporan_kegiatan?.file_laporan)),
    revisionAttachmentFile:
      laporanStatus === "revision" && p.surat_penolakan_file ? extractFilename(p.surat_penolakan_file) : undefined,
    revisionAttachmentPath: laporanStatus === "revision" ? p.surat_penolakan_file ?? undefined : undefined,
    attachmentLabel: p.laporan_kegiatan?.file_laporan ? "Hasil Laporan:" : undefined,
    attachmentFile: p.laporan_kegiatan?.file_laporan ? extractFilename(p.laporan_kegiatan.file_laporan) : undefined,
    attachmentPath: p.laporan_kegiatan?.file_laporan ?? undefined,
  });
  return steps;
}

function mapSubStatus(subStatus: string, overallStatus: string): TimelineStatus {
  if (overallStatus === "DITOLAK" && subStatus === "DITOLAK") return "rejected";
  if (subStatus === "SELESAI" || subStatus === "DISETUJUI") return "completed";
  if (subStatus === "DALAM_PROSES" || subStatus === "MENUNGGU") return "in_progress";
  if (subStatus === "DITOLAK") return "revision";
  return "locked";
}

function deriveLockedOrNext(prevStatus: TimelineStatus): TimelineStatus {
  return prevStatus === "completed" ? "in_progress" : "locked";
}

function extractFilename(path: string): string {
  return path.split("/").pop() ?? path;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getOverallChipStatus(p: Pengajuan): TimelineStatus {
  if (p.status === "SELESAI") return "completed";
  if (p.status === "DITOLAK") return "rejected";
  if (p.status_pemeriksaan === "DITOLAK" || p.laporan_kegiatan?.status === "DITOLAK") return "revision";
  return "in_progress";
}

function formatCurrency(value: string | number | null | undefined): string | null {
  if (value === null || value === undefined || value === "") return null;
  const amount = Number(value);
  if (!Number.isFinite(amount)) return String(value);
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

function firstNonEmpty(...values: Array<string | number | null | undefined>): string | number | null {
  for (const value of values) {
    if (value === null || value === undefined) continue;
    if (typeof value === "string" && value.trim() === "") continue;
    return value;
  }
  return null;
}

function displayRegionFallback(level: DiyRegionLevel, primary?: string | null, fallback?: string | null): string | null {
  const value = firstNonEmpty(primary, fallback);
  if (typeof value !== "string") return value === null ? null : String(value);
  return displayDiyRegionValue(level, value) || value;
}

/* ------------------------------------------------------------------ */
/*  Icons                                                              */
/* ------------------------------------------------------------------ */

function BackArrowIcon() {
  return (
    <svg width="12" height="20" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M3.828 6.778H16V8.778H3.828L9.192 14.142L7.778 15.556L0 7.778L7.778 0L9.192 1.414L3.828 6.778Z" fill="currentColor" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10Zm0-2a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm1-8h4v2h-6V7h2v5Z" fill="currentColor" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M18 8h2a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1h2V7a6 6 0 1 1 12 0v1Zm-2 0V7a4 4 0 0 0-8 0v1h8Zm-5 6v2h2v-2h-2Zm-4 0v2h2v-2H7Zm8 0v2h2v-2h-2Z" fill="currentColor" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M12 10.586L16.95 5.636L18.364 7.05L13.414 12L18.364 16.95L16.95 18.364L12 13.414L7.05 18.364L5.636 16.95L10.586 12L5.636 7.05L7.05 5.636L12 10.586Z" fill="currentColor" />
    </svg>
  );
}

function UploadCloudIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M4 19H20V12H22V20C22 20.5523 21.5523 21 21 21H3C2.44772 21 2 20.5523 2 20V12H4V19ZM13 9V16H11V9H6L12 3L18 9H13Z" fill="white" />
    </svg>
  );
}

function ArrowUpRightSmallIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M7 17L17 7M17 7H7M17 7V17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Status Chip                                                        */
/* ------------------------------------------------------------------ */

function StatusChip({ status }: { status: TimelineStatus }) {
  const config: Record<TimelineStatus, { label: string; className: string }> = {
    completed: { label: "Selesai", className: "bg-[rgba(114,225,40,0.16)] text-[#72e128]" },
    in_progress: { label: "Dalam Proses", className: "bg-[rgba(253,181,40,0.16)] text-[#fdb528]" },
    locked: { label: "Belum Tersedia", className: "bg-[rgba(255,77,73,0.16)] text-[#ff4d49]" },
    revision: { label: "Perlu Revisi", className: "bg-[rgba(255,77,73,0.16)] text-[#ff4d49]" },
    rejected: { label: "Ditolak", className: "bg-[rgba(255,77,73,0.16)] text-[#ff4d49]" },
  };
  const c = config[status];
  return (
    <span className={`inline-flex items-center justify-center whitespace-nowrap rounded-full px-2 py-[2px] text-[13px] font-medium leading-5 ${c.className}`}>
      {c.label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Timeline Dot                                                       */
/* ------------------------------------------------------------------ */

function TimelineDot({ status, showLine }: { status: TimelineStatus; showLine: boolean }) {
  const dotConfig: Record<TimelineStatus, { bgClass: string; colorClass: string; icon: React.ReactNode }> = {
    completed: { bgClass: "bg-[rgba(114,225,40,0.16)]", colorClass: "text-[#72e128]", icon: <CheckIcon /> },
    in_progress: { bgClass: "bg-[rgba(253,181,40,0.16)]", colorClass: "text-[#fdb528]", icon: <ClockIcon /> },
    locked: { bgClass: "bg-[rgba(255,77,73,0.16)]", colorClass: "text-[#ff4d49]", icon: <LockIcon /> },
    revision: { bgClass: "bg-[rgba(255,77,73,0.16)]", colorClass: "text-[#ff4d49]", icon: <XIcon /> },
    rejected: { bgClass: "bg-[rgba(255,77,73,0.16)]", colorClass: "text-[#ff4d49]", icon: <XIcon /> },
  };
  const config = dotConfig[status];

  return (
    <div className="relative flex justify-center">
      <span className={`z-[1] flex size-8 items-center justify-center rounded-full ${config.bgClass} ${config.colorClass}`}>
        {config.icon}
      </span>
      {showLine ? <span className="absolute top-8 h-[calc(100%+24px)] w-px bg-[rgba(38,43,67,0.12)]" /> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  PDF Chip                                                           */
/* ------------------------------------------------------------------ */

function PdfFileChip({ filename }: { filename: string }) {
  return <FilePreviewPill label={filename} />;
}

function DataRow({ label, value }: { label: string; value: string | number | null | undefined }) {
  return (
    <div className="grid gap-1 rounded-[8px] bg-[rgba(38,43,67,0.04)] px-3 py-2 sm:grid-cols-[160px_minmax(0,1fr)]">
      <dt className="text-[13px] font-medium leading-5 text-[rgba(38,43,67,0.55)]">{label}</dt>
      <dd className="min-w-0 break-words text-[14px] font-medium leading-5 text-[rgba(38,43,67,0.86)]">{value ?? "-"}</dd>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Page                                                          */
/* ------------------------------------------------------------------ */

export default function UserStatusDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { showToast } = useToast();

  const [data, setData] = useState<Pengajuan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [selectedLaporanFile, setSelectedLaporanFile] = useState<File | null>(null);
  const [selectedProposalFile, setSelectedProposalFile] = useState<File | null>(null);
  const [templateLaporanUrl, setTemplateLaporanUrl] = useState<string | null>(null);
  const [pdfPreview, setPdfPreview] = useState<FilePreviewState | null>(null);
  const [showDataModal, setShowDataModal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const proposalFileInputRef = useRef<HTMLInputElement>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const result = await pengajuanApi.getDetail(id);
      setData(result);
      setError(null);
    } catch (err: unknown) {
      const msg = err && typeof err === "object" && "message" in err ? String(err.message) : "Gagal memuat data pengajuan";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fasilitasiApi.getAll().then((list) => {
      const pentas = list.find((j) => j.jenis_fasilitasi_id === 1);
      setTemplateLaporanUrl(pentas?.template_laporan_file ?? null);
    }).catch(() => {/* silently ignore */});
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function handleSelectLaporanFile(file: File | null) {
    if (!file) {
      setSelectedLaporanFile(null);
      return;
    }

    const validationMessage = validateUploadFile(file, {
      ...pdfUploadValidation,
      label: "Laporan kegiatan",
    });

    if (validationMessage) {
      setSelectedLaporanFile(null);
      showToast("Laporan kegiatan wajib dalam format PDF", "error");
      return;
    }

    setSelectedLaporanFile(file);
  }

  function handleSelectProposalFile(file: File | null) {
    if (!file) {
      setSelectedProposalFile(null);
      return;
    }

    const validationMessage = validateUploadFile(file, {
      ...pdfUploadValidation,
      label: "Proposal",
    });

    if (validationMessage) {
      setSelectedProposalFile(null);
      showToast(validationMessage, "error");
      return;
    }

    setSelectedProposalFile(file);
  }

  async function openPdfPreview(path: string, title?: string) {
    try {
      const objectUrl = await fetchProtectedFileObjectUrl(path);
      setPdfPreview((current) => {
        releaseFilePreview(current);
        return { title: title ?? "Preview PDF", url: objectUrl };
      });
    } catch (err: unknown) {
      const msg = err && typeof err === "object" && "message" in err ? String(err.message) : "Gagal membuka file";
      showToast(msg, "error");
    }
  }

  function closePdfPreview() {
    setPdfPreview((current) => {
      releaseFilePreview(current);
      return null;
    });
  }

  useEffect(() => {
    return () => releaseFilePreview(pdfPreview);
  }, [pdfPreview]);

  async function handleUploadLaporan() {
    if (!data) return;

    if (!selectedLaporanFile) {
      showToast("Laporan kegiatan wajib diunggah", "error");
      return;
    }

    try {
      setUploading(true);
      await pengajuanApi.uploadLaporan(data.pengajuan_id, selectedLaporanFile);
      setSelectedLaporanFile(null);
      showToast("Laporan kegiatan berhasil diunggah.", "success");
      await fetchData();
    } catch (err: unknown) {
      const msg = err && typeof err === "object" && "message" in err ? String(err.message) : "Gagal mengunggah laporan";
      showToast(msg, "error");
    } finally {
      setUploading(false);
    }
  }

  async function handleUploadProposalRevision() {
    if (!data) return;

    if (!selectedProposalFile) {
      showToast("Proposal revisi wajib diunggah", "error");
      return;
    }

    try {
      setUploading(true);
      if (data.jenis_fasilitasi_id === 1) {
        await pengajuanApi.revisiPentas(data.pengajuan_id, {}, selectedProposalFile);
      } else {
        await pengajuanApi.revisiHibah(data.pengajuan_id, {}, selectedProposalFile);
      }
      setSelectedProposalFile(null);
      showToast("Proposal revisi berhasil diunggah.", "success");
      await fetchData();
    } catch (err: unknown) {
      const msg = err && typeof err === "object" && "message" in err ? String(err.message) : "Gagal mengunggah proposal revisi";
      showToast(msg, "error");
    } finally {
      setUploading(false);
    }
  }

  if (loading) {
    return (
      <section className="flex h-full items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-4 border-[#c23513] border-t-transparent" />
      </section>
    );
  }

  if (error || !data) {
    return (
      <section className="flex h-full flex-col items-center justify-center gap-4 px-4">
        <p className="text-[15px] text-[rgba(38,43,67,0.7)]">{error ?? "Data tidak ditemukan"}</p>
        <Link
          href="/dashboard"
          className="inline-flex h-[38px] items-center justify-center gap-2 rounded-[8px] bg-[#c23513] px-[22px] text-[15px] font-medium leading-[22px] text-white shadow-[0_2px_6px_0_rgba(38,43,67,0.14)] transition-colors hover:bg-[#a62c10]"
        >
          Kembali ke Dashboard
        </Link>
      </section>
    );
  }

  const isPentas = data.jenis_fasilitasi_id === 1;
  const timeline = isPentas ? buildPentasTimeline(data) : buildHibahTimeline(data);
  const overallStatus = getOverallChipStatus(data);
  const kategori = isPentas ? "Fasilitasi Pentas" : "Fasilitasi Hibah";
  const namaKegiatan = data.lembaga_budaya?.nama_lembaga ?? data.judul_kegiatan ?? data.jenis_kegiatan ?? "-";
  const tanggalPengajuan = formatDate(data.tanggal_pengajuan);
  const canRevisePengajuan = data.status !== "DITOLAK" && data.status_pemeriksaan === "DITOLAK";

  return (
    <section className="h-full overflow-y-auto px-4 py-6 sm:px-6">
      <div className="mx-auto w-full max-w-[950px] pb-10 pt-6 lg:pt-[28px]">
        <Link
          href="/dashboard"
          className="inline-flex h-[38px] items-center justify-center gap-2 rounded-[8px] bg-[#c23513] px-[22px] text-[15px] font-medium leading-[22px] text-white shadow-[0_2px_6px_0_rgba(38,43,67,0.14)] transition-colors hover:bg-[#a62c10]"
        >
          <BackArrowIcon />
          Kembali
        </Link>

        <section className="mt-6">
          <h1 className="text-[28px] font-medium leading-[42px] text-[rgba(38,43,67,0.9)]">
            Status Pengajuan Fasilitasi
          </h1>
          <p className="mt-4 text-[13px] leading-5 text-[rgba(38,43,67,0.7)]">
            Pantau perkembangan pengajuan fasilitas pentas dan sarana prasarana yang telah Anda ajukan.
          </p>

          <div className="mt-4 overflow-hidden rounded-[10px] bg-white shadow-[0_4px_14px_0_rgba(38,43,67,0.16)]">
            <div className="hidden overflow-x-auto md:block">
              <div className="min-w-[820px]">
                {/* Table Header */}
                <div className="grid grid-cols-[minmax(260px,1.35fr)_minmax(180px,1fr)_minmax(180px,1fr)_150px] border-b border-[rgba(38,43,67,0.12)] bg-[#f5f5f7]">
                  {["NAMA KEGIATAN", "KATEGORI", "TANGGAL PENGAJUAN", "STATUS"].map((heading, index) => (
                    <div key={heading} className={`px-5 py-5 ${index < 3 ? "border-r border-[rgba(38,43,67,0.12)]" : ""}`}>
                      <p className="text-[13px] font-medium leading-6 tracking-[0.2px] text-[rgba(38,43,67,0.9)]">{heading}</p>
                    </div>
                  ))}
                </div>

                {/* Table Row */}
                <div className="grid min-h-[54px] grid-cols-[minmax(260px,1.35fr)_minmax(180px,1fr)_minmax(180px,1fr)_150px] border-b border-[rgba(38,43,67,0.12)]">
                  <div className="flex items-center px-5">
                    <p className="break-words text-[15px] font-medium leading-[22px] text-[rgba(38,43,67,0.9)]">{namaKegiatan}</p>
                  </div>
                  <div className="flex items-center gap-3 px-5">
                    <span className="flex size-[30px] items-center justify-center rounded-full bg-[rgba(194,53,19,0.16)]">
                      <Image src={withBasePath("/figma/shopping-bag-3-line.png")} alt="" width={18} height={18} aria-hidden="true" className="size-[18px]" />
                    </span>
                    <p className="text-[15px] leading-[22px] text-[rgba(38,43,67,0.9)]">{kategori}</p>
                  </div>
                  <div className="flex items-center px-5">
                    <p className="text-[15px] leading-[22px] text-[rgba(38,43,67,0.7)]">{tanggalPengajuan}</p>
                  </div>
                  <div className="flex items-center px-5">
                    <StatusChip status={overallStatus} />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-3 border-b border-[rgba(38,43,67,0.12)] p-4 md:hidden">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.2px] text-[rgba(38,43,67,0.45)]">Nama Kegiatan</p>
                <p className="mt-1 break-words text-[15px] font-semibold leading-[22px] text-[rgba(38,43,67,0.9)]">{namaKegiatan}</p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.2px] text-[rgba(38,43,67,0.45)]">Kategori</p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-[rgba(194,53,19,0.16)]">
                      <Image src={withBasePath("/figma/shopping-bag-3-line.png")} alt="" width={18} height={18} aria-hidden="true" className="size-[18px]" />
                    </span>
                    <p className="text-[15px] leading-[22px] text-[rgba(38,43,67,0.9)]">{kategori}</p>
                  </div>
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.2px] text-[rgba(38,43,67,0.45)]">Tanggal Pengajuan</p>
                  <p className="mt-1 text-[15px] leading-[22px] text-[rgba(38,43,67,0.7)]">{tanggalPengajuan}</p>
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.2px] text-[rgba(38,43,67,0.45)]">Status</p>
                  <div className="mt-1">
                    <StatusChip status={overallStatus} />
                  </div>
                </div>
              </div>
            </div>

            {/* Timeline Section */}
            <div className="px-4 py-4 sm:px-5">
                  <div className="space-y-6">
                    {timeline.map((step, index) => (
                      <div key={step.title} className="grid grid-cols-[32px_minmax(0,1fr)] gap-3 md:grid-cols-[160px_32px_minmax(0,1fr)] md:gap-5">
                        <div className="hidden items-start justify-end pt-3 md:flex">
                          <StatusChip status={step.status} />
                        </div>

                        <TimelineDot status={step.status} showLine={index < timeline.length - 1} />

                        <article className="rounded-[10px] bg-white p-4 shadow-[0_4px_14px_0_rgba(38,43,67,0.16)] md:p-5">
                          <div className="mb-2 md:hidden">
                            <StatusChip status={step.status} />
                          </div>
                          <h2 className="text-[15px] font-medium leading-[22px] text-[rgba(38,43,67,0.9)]">
                            {step.title}
                          </h2>
                          {step.status !== "locked" && (
                            <p className="mt-4 text-[15px] leading-[22px] text-[rgba(38,43,67,0.7)]">
                              {step.description}
                            </p>
                          )}

                          {step.details && (
                            <div className="mt-3 text-[15px] leading-[22px] text-[rgba(38,43,67,0.7)]">
                              {step.detailsTitle ? <p>{step.detailsTitle}</p> : null}
                              <ul className="ml-[22px] list-disc">
                                {step.details.map((d) => (
                                  <li key={d}>{d}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {(() => {
                            const revisionAttachmentPath =
                              step.status === "revision" ? step.revisionAttachmentPath ?? data.surat_penolakan_file ?? undefined : undefined;
                            const revisionAttachmentFile =
                              step.revisionAttachmentFile ?? (revisionAttachmentPath ? extractFilename(revisionAttachmentPath) : undefined);

                            return revisionAttachmentPath && revisionAttachmentFile ? (
                              <div className="mt-4 space-y-2">
                                <p className="text-[15px] leading-[22px] text-[rgba(38,43,67,0.7)]">
                                  Surat Revisi:
                                </p>
                                <button
                                  type="button"
                                  onClick={() => openPdfPreview(revisionAttachmentPath, "Surat Revisi")}
                                  className="inline-flex max-w-full"
                                >
                                  <PdfFileChip filename={revisionAttachmentFile} />
                                </button>
                              </div>
                            ) : null;
                          })()}

                          {step.title.includes("Pemeriksaan") && step.status !== "locked" && !step.canUploadProposalRevision ? (
                            <div className="mt-4">
                              <button
                                type="button"
                                onClick={() => setShowDataModal(true)}
                                className="inline-flex w-fit items-center justify-center gap-2 rounded-lg bg-[#c23513] px-[18px] py-2 text-[15px] font-medium leading-[22px] text-white shadow-[0_2px_6px_0_rgba(38,43,67,0.14)] transition-colors hover:bg-[#a62c10]"
                              >
                                Lihat Data Pengajuan
                                <ArrowUpRightSmallIcon />
                              </button>
                            </div>
                          ) : null}

                          {canRevisePengajuan && step.canUploadProposalRevision ? (
                            <div className="mt-4 flex flex-col gap-2">
                              <input
                                ref={proposalFileInputRef}
                                type="file"
                                accept=".pdf,application/pdf"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0] ?? null;
                                  handleSelectProposalFile(file);
                                  e.currentTarget.value = "";
                                }}
                              />
                              {selectedProposalFile ? (
                                <SelectedFileBadge filename={selectedProposalFile.name} />
                              ) : null}
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  disabled={uploading}
                                  onClick={() => proposalFileInputRef.current?.click()}
                                  className="inline-flex w-fit items-center justify-center gap-2 rounded-lg border border-[rgba(38,43,67,0.22)] px-[20px] py-2 text-[15px] font-medium capitalize leading-[22px] text-[rgba(38,43,67,0.78)] transition-colors hover:bg-[rgba(38,43,67,0.04)] disabled:opacity-50"
                                >
                                  Pilih Proposal
                                </button>
                                <button
                                  type="button"
                                  disabled={uploading}
                                  onClick={() => handleUploadProposalRevision()}
                                  className="inline-flex w-fit items-center justify-center gap-2 rounded-lg bg-[#c23513] px-[22px] py-2 text-[15px] font-medium capitalize leading-[22px] text-white shadow-[0_2px_6px_0_rgba(38,43,67,0.14)] transition-colors hover:bg-[#a62c10] disabled:opacity-50"
                                >
                                  {uploading ? "Mengunggah..." : "Upload Ulang Proposal"}
                                  <UploadCloudIcon />
                                </button>
                              </div>
                            </div>
                          ) : null}

                          {step.scheduledDate && (
                            <div className="mt-4">
                              <p className="text-[15px] leading-[22px] text-[rgba(38,43,67,0.7)]">
                                Hari/Tanggal: <span className="font-semibold text-[rgba(38,43,67,0.9)]">{step.scheduledDate}</span>
                              </p>
                            </div>
                          )}

                          {step.title === "Pelaporan Kegiatan" && step.status !== "locked" && (
                            <div className="mt-4 space-y-2">
                              <p className="text-[15px] leading-[22px] text-[rgba(38,43,67,0.7)]">
                                Contoh Laporan:
                              </p>
                              {templateLaporanUrl ? (
                                <button
                                  type="button"
                                  onClick={() => openPdfPreview(templateLaporanUrl, "Contoh Laporan")}
                                  className="inline-flex"
                                >
                                  <PdfFileChip filename={templateLaporanUrl.split("/").pop() ?? "Contoh Laporan Kegiatan.pdf"} />
                                </button>
                              ) : (
                                <PdfFileChip filename="Contoh Laporan Kegiatan.pdf" />
                              )}
                            </div>
                          )}

                          {step.title === "Pelaporan Kegiatan" && step.status !== "locked" && (
                            <div className="mt-4 space-y-2">
                              <p className="text-[15px] leading-[22px] text-[rgba(38,43,67,0.7)]">
                                Hasil Laporan:
                              </p>
                              {step.attachmentFile && step.attachmentPath ? (
                                <button
                                  type="button"
                                  onClick={() => openPdfPreview(step.attachmentPath!, step.attachmentFile)}
                                  className="inline-flex"
                                >
                                  <PdfFileChip filename={step.attachmentFile} />
                                </button>
                              ) : null}

                              {step.canUploadLaporan ? (
                                <div className="flex flex-col gap-2">
                                  <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".pdf,application/pdf"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0] ?? null;
                                      handleSelectLaporanFile(file);
                                      e.currentTarget.value = "";
                                    }}
                                  />
                                  {selectedLaporanFile ? (
                                    <SelectedFileBadge filename={selectedLaporanFile.name} />
                                  ) : null}
                                  <div className="flex flex-wrap gap-2">
                                    <button
                                      type="button"
                                      disabled={uploading}
                                      onClick={() => fileInputRef.current?.click()}
                                      className="inline-flex w-fit items-center justify-center gap-2 rounded-lg border border-[rgba(38,43,67,0.22)] px-[20px] py-2 text-[15px] font-medium capitalize leading-[22px] text-[rgba(38,43,67,0.78)] transition-colors hover:bg-[rgba(38,43,67,0.04)] disabled:opacity-50"
                                    >
                                      {step.attachmentFile ? "Upload ulang" : "Pilih File"}
                                    </button>
                                    <button
                                      type="button"
                                      disabled={uploading}
                                      onClick={() => handleUploadLaporan()}
                                      className="inline-flex w-fit items-center justify-center gap-2 rounded-lg bg-[#c23513] px-[22px] py-2 text-[15px] font-medium capitalize leading-[22px] text-white shadow-[0_2px_6px_0_rgba(38,43,67,0.14)] transition-colors hover:bg-[#a62c10] disabled:opacity-50"
                                    >
                                      {uploading ? "Mengunggah..." : step.attachmentFile ? "Simpan Upload Ulang" : "Submit Laporan"}
                                      <UploadCloudIcon />
                                    </button>
                                  </div>
                                </div>
                              ) : null}
                            </div>
                          )}

                          {step.title !== "Pelaporan Kegiatan" && step.attachmentLabel && step.attachmentFile && (
                            <div className="mt-4 space-y-2">
                              <p className="text-[15px] leading-[22px] text-[rgba(38,43,67,0.7)]">
                                {step.attachmentLabel}
                              </p>
                              {step.attachmentPath ? (
                                <button
                                  type="button"
                                  onClick={() => openPdfPreview(step.attachmentPath!, step.attachmentFile)}
                                  className="inline-flex"
                                >
                                  <PdfFileChip filename={step.attachmentFile} />
                                </button>
                              ) : (
                                <PdfFileChip filename={step.attachmentFile} />
                              )}
                            </div>
                          )}
                        </article>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
        </section>
      </div>

      {showDataModal ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 px-4 py-8"
          onClick={() => setShowDataModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Data pengajuan"
        >
          <div
            className="relative w-full max-w-[640px] rounded-[14px] bg-white shadow-[0_24px_60px_rgba(22,35,71,0.22)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[rgba(38,43,67,0.10)] px-6 py-5">
              <h2 className="text-[18px] font-semibold text-[rgba(38,43,67,0.9)]">Data Pengajuan</h2>
              <button
                type="button"
                onClick={() => setShowDataModal(false)}
                className="flex size-8 items-center justify-center rounded-full text-[rgba(38,43,67,0.5)] hover:bg-[rgba(38,43,67,0.06)]"
                aria-label="Tutup data pengajuan"
              >
                <XIcon />
              </button>
            </div>

            <div className="space-y-6 px-6 py-5">
              {data.lembaga_budaya ? (
                <section>
                  <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-[rgba(38,43,67,0.5)]">Data Lembaga Budaya</h3>
                  <dl className="space-y-2">
                    <DataRow label="Nama Lembaga" value={data.lembaga_budaya.nama_lembaga} />
                    <DataRow label="Jenis Lembaga" value={data.lembaga_budaya.jenis_lembaga ?? data.lembaga_budaya.jenis_kesenian} />
                    <DataRow label="Alamat" value={data.lembaga_budaya.alamat} />
                    <DataRow label="No. HP" value={data.lembaga_budaya.no_hp} />
                    <DataRow label="Email" value={data.lembaga_budaya.email} />
                  </dl>
                </section>
              ) : null}

              <section>
                <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-[rgba(38,43,67,0.5)]">Paket Fasilitasi</h3>
                <dl className="space-y-2">
                  <DataRow label="Jenis Fasilitasi" value={kategori} />
                  <DataRow label="Paket Fasilitasi" value={data.paket_fasilitasi?.nama_paket ?? data.jenis_kegiatan} />
                  <DataRow label="Nilai Bantuan" value={formatCurrency(data.paket_fasilitasi?.nilai_bantuan)} />
                </dl>
              </section>

              <section>
                <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-[rgba(38,43,67,0.5)]">
                  {isPentas ? "Data Kegiatan" : "Data Pengiriman"}
                </h3>
                <dl className="space-y-2">
                  <DataRow label="Jenis Kegiatan" value={data.jenis_kegiatan} />
                  {isPentas ? (
                    <>
                      <DataRow label="Judul Kegiatan" value={data.judul_kegiatan} />
                      <DataRow label="Tujuan Kegiatan" value={data.tujuan_kegiatan} />
                      <DataRow label="Lokasi Kegiatan" value={data.lokasi_kegiatan} />
                      <DataRow label="Tanggal Mulai" value={data.tanggal_mulai ? formatDate(data.tanggal_mulai) : null} />
                      <DataRow label="Tanggal Selesai" value={data.tanggal_selesai ? formatDate(data.tanggal_selesai) : null} />
                      <DataRow label="Email Pengajuan" value={firstNonEmpty(data.email, data.email_pic, data.lembaga_budaya?.email)} />
                      <DataRow label="No. HP Pengajuan" value={firstNonEmpty(data.no_hp, data.no_hp_pic, data.lembaga_budaya?.no_hp)} />
                      <DataRow label="Alamat Lembaga" value={data.alamat_lembaga ?? data.lembaga_budaya?.alamat} />
                      <DataRow label="Provinsi" value={displayRegionFallback("provinsi", data.provinsi, data.lembaga_budaya?.provinsi)} />
                      <DataRow label="Kabupaten / Kota" value={displayRegionFallback("kabupaten_kota", data.kabupaten_kota, data.lembaga_budaya?.kabupaten_kota)} />
                      <DataRow label="Kecamatan" value={displayRegionFallback("kecamatan", data.kecamatan, data.lembaga_budaya?.kecamatan)} />
                      <DataRow label="Kelurahan / Desa" value={displayRegionFallback("kelurahan_desa", data.kelurahan_desa, data.lembaga_budaya?.kelurahan_desa)} />
                      <DataRow label="Kode Pos" value={firstNonEmpty(data.kode_pos, data.lembaga_budaya?.kode_pos)} />
                    </>
                  ) : (
                    <>
                      <DataRow label="Nama Penerima" value={data.nama_penerima} />
                      <DataRow label="Email Penerima" value={data.email_penerima} />
                      <DataRow label="No. HP Penerima" value={data.no_hp_penerima} />
                      <DataRow label="Alamat Pengiriman" value={data.alamat_pengiriman} />
                      <DataRow label="Provinsi" value={displayRegionFallback("provinsi", data.provinsi, data.lembaga_budaya?.provinsi)} />
                      <DataRow label="Kabupaten / Kota" value={displayRegionFallback("kabupaten_kota", data.kabupaten_kota, data.lembaga_budaya?.kabupaten_kota)} />
                      <DataRow label="Kecamatan" value={displayRegionFallback("kecamatan", data.kecamatan, data.lembaga_budaya?.kecamatan)} />
                      <DataRow label="Kelurahan / Desa" value={displayRegionFallback("kelurahan_desa", data.kelurahan_desa, data.lembaga_budaya?.kelurahan_desa)} />
                      <DataRow label="Kode Pos" value={firstNonEmpty(data.kode_pos, data.lembaga_budaya?.kode_pos)} />
                    </>
                  )}
                </dl>
              </section>

              {isPentas ? (
                <section>
                  <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-[rgba(38,43,67,0.5)]">Data Dana dan Rekening</h3>
                  <dl className="space-y-2">
                    <DataRow label="Total Dana Diajukan" value={formatCurrency(data.total_pengajuan_dana)} />
                    <DataRow label="Nama Bank" value={data.nama_bank} />
                    <DataRow label="Nomor Rekening" value={data.nomor_rekening} />
                    <DataRow label="Nama Pemegang Rekening" value={data.nama_pemegang_rekening} />
                  </dl>
                </section>
              ) : null}

              <section>
                <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-[rgba(38,43,67,0.5)]">Dokumen</h3>
                {data.proposal_file ? (
                  <button
                    type="button"
                    onClick={() => openPdfPreview(data.proposal_file, data.proposal_file.split("/").pop() ?? "Proposal")}
                    className="inline-flex max-w-full"
                  >
                    <PdfFileChip filename={data.proposal_file.split("/").pop() ?? "Proposal"} />
                  </button>
                ) : (
                  <p className="text-[14px] leading-5 text-[rgba(38,43,67,0.62)]">Proposal belum tersedia.</p>
                )}
              </section>
            </div>

            <div className="border-t border-[rgba(38,43,67,0.10)] px-6 py-4">
              <button
                type="button"
                onClick={() => setShowDataModal(false)}
                className="inline-flex h-[38px] items-center justify-center rounded-[8px] border border-[rgba(38,43,67,0.22)] px-5 text-[15px] font-medium text-[rgba(38,43,67,0.78)] hover:bg-[rgba(38,43,67,0.04)]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <FilePreviewModal preview={pdfPreview} onClose={closePdfPreview} />
    </section>
  );
}
