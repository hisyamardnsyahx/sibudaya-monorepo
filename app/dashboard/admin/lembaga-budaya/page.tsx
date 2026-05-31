"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { adminLembagaApi } from "@/app/lib/api";
import { useToast } from "@/app/lib/toast-context";
import type { AdminLembaga, AdminLembagaRiwayatPengajuan, UpdateAdminLembagaInformasiDto } from "@/app/lib/types";
import { fetchProtectedFileObjectUrl } from "@/app/lib/file-url";
import { DIY_PROVINCE, DIY_REGENCIES, getDiyDistrictById, getDiyRegencyById, normalizeDiyRegionId } from "@/app/lib/diy-wilayah";
import { getCurrentSertifikatPath } from "@/app/lib/lembaga-files";
import { formatLembagaLocation } from "@/app/lib/lembaga-location";

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M11 19A8 8 0 1 0 11 3a8 8 0 0 0 0 16Z" stroke="currentColor" strokeWidth="2" />
      <path d="m21 21-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M15.73 9.58 14.31 8.16 5 17.48v1.41h1.41l9.32-9.31ZM17.14 8.16l1.42-1.41-1.42-1.42-1.41 1.42 1.41 1.41ZM7.24 20.89H3v-4.24L16.44 3.21a1 1 0 0 1 1.41 0l2.83 2.83a1 1 0 0 1 0 1.41L7.24 20.89Z" fill="currentColor" />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M17 6h5v2h-2v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8H2V6h5V3a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v3ZM6 8v12h12V8H6Zm3 3h2v6H9v-6Zm4 0h2v6h-2v-6ZM9 4v2h6V4H9Z" fill="currentColor" />
    </svg>
  );
}

function CameraIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2v11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function UserProfileIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="11" width="18" height="11" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function DocumentListIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function BoxIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="m3.27 6.96 8.73 5.04 8.73-5.04M12 22.08V12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m7 17 10-10M17 7H7M17 7v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type TabKey = "informasi" | "keamanan" | "pentas" | "hibah";

type FormState = Required<UpdateAdminLembagaInformasiDto>;

type FilePreviewState = {
  title: string;
  url: string;
};

const emptyForm: FormState = {
  nama_lembaga: "",
  nik_lembaga: "",
  masa_berlaku_sampai: "",
  jenis_kesenian: "",
  alamat: "",
  provinsi: "",
  kabupaten_kota: "",
  kecamatan: "",
  kelurahan_desa: "",
  kode_pos: "",
  email: "",
  no_hp: "",
  nomor_rekening: "",
  nama_pemegang_rekening: "",
  nama_bank: "",
  kepala_nik_ktp: "",
  kepala_nama_depan: "",
  kepala_nama_belakang: "",
};

function getApiErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

function initials(name?: string | null): string {
  const words = (name || "-").trim().split(/\s+/).filter(Boolean);
  return (words[0]?.[0] ?? "-").concat(words[1]?.[0] ?? "").toUpperCase();
}

function formatDate(value?: string | null): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "long", year: "numeric" }).format(date);
}

function toDateInput(value?: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);
  return date.toISOString().slice(0, 10);
}

function getLocation(lembaga: AdminLembaga): string {
  return formatLembagaLocation(lembaga);
}

function getTotalPengajuan(lembaga: AdminLembaga): number {
  const totalRiwayat = (lembaga.riwayat_pentas?.length ?? 0) + (lembaga.riwayat_hibah?.length ?? 0);
  return (
    lembaga.total_pengajuan ??
    lembaga.jumlah_pengajuan ??
    lembaga._count?.pengajuan ??
    (totalRiwayat > 0 ? totalRiwayat : undefined) ??
    lembaga.pengajuan?.length ??
    0
  );
}

function isActive(lembaga: AdminLembaga): boolean {
  if (typeof lembaga.status === "boolean") return lembaga.status;
  if (typeof lembaga.status === "string") return !["NON_AKTIF", "NON-AKTIF", "INACTIVE", "DIBLOKIR"].includes(lembaga.status.toUpperCase());
  return true;
}

function getPengajuanList(lembaga: AdminLembaga | null, jenisFasilitasiId: number): AdminLembagaRiwayatPengajuan[] {
  if (!lembaga) return [];
  if (jenisFasilitasiId === 1 && lembaga.riwayat_pentas) return lembaga.riwayat_pentas;
  if (jenisFasilitasiId === 2 && lembaga.riwayat_hibah) return lembaga.riwayat_hibah;
  return (lembaga.pengajuan ?? []).filter((item) => item.jenis_fasilitasi_id === jenisFasilitasiId);
}

function getStatusLabel(status?: string | null): string {
  if (!status) return "-";
  return status.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
}

function getFilePreviewTitle(path: string, fallback: string): string {
  const filename = path.split(/[\\/]/).pop()?.split("?")[0];
  if (!filename) return fallback;
  try {
    return decodeURIComponent(filename);
  } catch {
    return filename;
  }
}

function releaseFilePreview(preview: FilePreviewState | null) {
  if (preview?.url.startsWith("blob:")) {
    URL.revokeObjectURL(preview.url);
  }
}

function fieldValue(lembaga: AdminLembaga, key: keyof FormState): string {
  return String(lembaga[key] ?? "");
}

function getJenisLembaga(lembaga: AdminLembaga): string {
  return String(lembaga.jenis_lembaga ?? lembaga.jenis_kesenian ?? "");
}

function getAccountField(lembaga: AdminLembaga, key: "email" | "no_telp"): string {
  return String(lembaga[key === "no_telp" ? "no_hp" : "email"] ?? lembaga.user?.[key] ?? "");
}

function mergeLembagaData(current: AdminLembaga, detail: AdminLembaga): AdminLembaga {
  return {
    ...current,
    ...detail,
    user: {
      ...(current.user ?? {}),
      ...(detail.user ?? {}),
    },
    sertifikat_nik: detail.sertifikat_nik ?? current.sertifikat_nik,
    pengajuan: detail.pengajuan ?? current.pengajuan,
    riwayat_pentas: detail.riwayat_pentas ?? current.riwayat_pentas,
    riwayat_hibah: detail.riwayat_hibah ?? current.riwayat_hibah,
    statistik: detail.statistik ?? current.statistik,
  };
}

function buildForm(lembaga: AdminLembaga): FormState {
  const provinsi = normalizeDiyRegionId("provinsi", fieldValue(lembaga, "provinsi"));
  const kabupatenKota = normalizeDiyRegionId("kabupaten_kota", fieldValue(lembaga, "kabupaten_kota"));
  const kecamatan = normalizeDiyRegionId("kecamatan", fieldValue(lembaga, "kecamatan"), kabupatenKota);

  return {
    ...emptyForm,
    nama_lembaga: fieldValue(lembaga, "nama_lembaga"),
    nik_lembaga: String(lembaga.nik_lembaga ?? lembaga.sertifikat_nik?.nomor_nik ?? ""),
    masa_berlaku_sampai: toDateInput(lembaga.masa_berlaku_sampai || lembaga.sertifikat_nik?.tanggal_berlaku_sampai),
    jenis_kesenian: getJenisLembaga(lembaga),
    alamat: fieldValue(lembaga, "alamat"),
    provinsi,
    kabupaten_kota: kabupatenKota,
    kecamatan,
    kelurahan_desa: normalizeDiyRegionId("kelurahan_desa", fieldValue(lembaga, "kelurahan_desa"), kecamatan),
    kode_pos: fieldValue(lembaga, "kode_pos"),
    email: getAccountField(lembaga, "email"),
    no_hp: getAccountField(lembaga, "no_telp"),
    nomor_rekening: fieldValue(lembaga, "nomor_rekening"),
    nama_pemegang_rekening: fieldValue(lembaga, "nama_pemegang_rekening"),
    nama_bank: fieldValue(lembaga, "nama_bank"),
    kepala_nik_ktp: fieldValue(lembaga, "kepala_nik_ktp"),
    kepala_nama_depan: fieldValue(lembaga, "kepala_nama_depan"),
    kepala_nama_belakang: fieldValue(lembaga, "kepala_nama_belakang"),
  };
}

function TextField({
  label,
  value,
  type = "text",
  disabled = false,
  onChange,
}: {
  label: string;
  value: string;
  type?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative">
      <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
        {label}
      </label>
      <input
        type={type}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="h-[52px] w-full rounded-lg border border-[rgba(38,43,67,0.16)] bg-transparent px-4 text-[15px] text-[rgba(38,43,67,0.9)] outline-none focus:border-[#c23513] disabled:cursor-not-allowed disabled:bg-[rgba(38,43,67,0.035)] disabled:text-[rgba(38,43,67,0.45)]"
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  options,
  disabled = false,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  options: { id: string; label: string }[];
  disabled?: boolean;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative">
      <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
        {label}
      </label>
      <select
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="h-[52px] w-full appearance-none rounded-lg border border-[rgba(38,43,67,0.16)] bg-white px-4 pr-10 text-[15px] text-[rgba(38,43,67,0.9)] outline-none transition-colors focus:border-[#c23513] disabled:cursor-not-allowed disabled:bg-[rgba(38,43,67,0.035)] disabled:text-[rgba(38,43,67,0.45)]"
      >
        <option value="" disabled>{placeholder}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>{option.label}</option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[rgba(38,43,67,0.45)]">›</span>
    </div>
  );
}

function PasswordField({
  label,
  value,
  visible,
  onToggleVisible,
  onChange,
}: {
  label: string;
  value: string;
  visible: boolean;
  onToggleVisible: () => void;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative">
      <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
        {label}
      </label>
      <input
        type={visible ? "text" : "password"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-[52px] w-full rounded-lg border border-[rgba(38,43,67,0.16)] bg-transparent px-4 pr-12 text-[15px] text-[rgba(38,43,67,0.9)] outline-none focus:border-[#c23513]"
      />
      <button
        type="button"
        onClick={onToggleVisible}
        className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-[rgba(38,43,67,0.45)] transition-colors hover:bg-[rgba(38,43,67,0.06)] hover:text-[rgba(38,43,67,0.72)] focus:outline-none focus:ring-2 focus:ring-[#c23513]/25"
        aria-label={visible ? `Sembunyikan ${label}` : `Tampilkan ${label}`}
      >
        {visible ? <EyeOffIcon className="size-[18px]" /> : <EyeIcon className="size-[18px]" />}
      </button>
    </div>
  );
}

function EyeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M2.06 12.35a1 1 0 0 1 0-.7A10.75 10.75 0 0 1 12 5a10.75 10.75 0 0 1 9.94 6.65 1 1 0 0 1 0 .7A10.75 10.75 0 0 1 12 19a10.75 10.75 0 0 1-9.94-6.65Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <path d="m2 2 20 20" />
    </svg>
  );
}

function FileField({
  label,
  currentPath,
  accept = "application/pdf,image/*",
  onPreview,
  onChange,
}: {
  label: string;
  currentPath?: string | null;
  accept?: string;
  onPreview: (path: string, fallbackTitle: string) => Promise<void>;
  onChange: (file: File | null) => void;
}) {
  const [fileName, setFileName] = useState("");
  const [isOpening, setIsOpening] = useState(false);
  const [openError, setOpenError] = useState("");

  return (
    <div className="relative">
      <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
        {label}
      </label>
      <div
        className="flex min-h-[52px] w-full flex-col justify-center gap-2 rounded-lg border border-[rgba(38,43,67,0.16)] px-4 py-2 sm:flex-row sm:items-center sm:justify-between"
      >
        {currentPath ? (
          <button
            type="button"
            disabled={isOpening}
            onClick={async () => {
              setIsOpening(true);
              setOpenError("");
              try {
                await onPreview(currentPath, label);
              } catch (error) {
                setOpenError(getApiErrorMessage(error, "Gagal membuka file tersimpan."));
              } finally {
                setIsOpening(false);
              }
            }}
            className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#c23513] bg-[rgba(194,53,19,0.06)] px-3 py-1.5 text-[12px] font-semibold text-[#c23513] transition-colors hover:bg-[rgba(194,53,19,0.12)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <DocumentListIcon />
            <span className="min-w-0 truncate">{isOpening ? "Membuka..." : "Preview"}</span>
          </button>
        ) : (
          <span className="text-[13px] text-[rgba(38,43,67,0.45)]">Belum ada file</span>
        )}
        <label className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#c23513] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#a62c10]">
          {fileName || "Upload ulang"}
          <input
            type="file"
            accept={accept}
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              setFileName(file?.name ?? "");
              onChange(file);
            }}
          />
        </label>
      </div>
      {openError ? <p className="mt-1 text-[12px] text-red-600">{openError}</p> : null}
    </div>
  );
}

function FilePreviewModal({ preview, onClose }: { preview: FilePreviewState | null; onClose: () => void }) {
  if (!preview) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/45 px-4 py-6">
      <div className="flex h-[86vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_80px_rgba(0,0,0,0.28)]">
        <div className="flex min-h-14 items-center justify-between gap-3 border-b border-[rgba(38,43,67,0.12)] px-5">
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold text-[rgba(38,43,67,0.9)]">Preview PDF</p>
            <p className="truncate text-[12px] text-[rgba(38,43,67,0.55)]">{preview.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-[22px] leading-none text-[rgba(38,43,67,0.65)] transition-colors hover:bg-[rgba(38,43,67,0.08)]"
            aria-label="Tutup preview"
          >
            ×
          </button>
        </div>
        <div className="min-h-0 flex-1 bg-[rgba(38,43,67,0.04)]">
          <iframe src={preview.url} title={preview.title} className="h-full w-full border-0 bg-white" />
        </div>
      </div>
    </div>
  );
}

function ProtectedImage({ path, alt, className }: { path: string; alt: string; className?: string }) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let objectUrl: string | null = null;
    let canceled = false;

    fetchProtectedFileObjectUrl(path)
      .then((url) => {
        if (canceled) {
          URL.revokeObjectURL(url);
          return;
        }
        objectUrl = url;
        setSrc(url);
      })
      .catch(() => setSrc(null));

    return () => {
      canceled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path]);

  if (!src) return null;

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} />;
}

export default function LembagaBudayaPage() {
  const { showToast } = useToast();
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const [lembagaList, setLembagaList] = useState<AdminLembaga[]>([]);
  const [selectedLembaga, setSelectedLembaga] = useState<AdminLembaga | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<TabKey>("informasi");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [sortAsc, setSortAsc] = useState(true);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [sertifikatFile, setSertifikatFile] = useState<File | null>(null);
  const [ktpFile, setKtpFile] = useState<File | null>(null);
  const [resetForm, setResetForm] = useState({ password: "", confirm_password: "" });
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [showResetConfirmPassword, setShowResetConfirmPassword] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminLembaga | null>(null);
  const [filePreview, setFilePreview] = useState<FilePreviewState | null>(null);

  const loadLembaga = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await adminLembagaApi.getAll();
      setLembagaList(data);
      setSelectedLembaga((current) => {
        if (!current) return current;
        return data.find((item) => item.lembaga_id === current.lembaga_id) ?? current;
      });
    } catch (error) {
      showToast(getApiErrorMessage(error, "Gagal memuat daftar lembaga budaya."), "error");
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadLembaga();
  }, [loadLembaga]);

  useEffect(() => {
    return () => releaseFilePreview(filePreview);
  }, [filePreview]);

  const filteredLembaga = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const rows = query
      ? lembagaList.filter((item) =>
          [item.nama_lembaga, item.nik_lembaga, getJenisLembaga(item), item.email, item.kecamatan, item.kabupaten_kota]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(query)),
        )
      : lembagaList;

    return [...rows].sort((a, b) => {
      const result = a.nama_lembaga.localeCompare(b.nama_lembaga, "id");
      return sortAsc ? result : -result;
    });
  }, [lembagaList, searchQuery, sortAsc]);

  const openDetailView = async (lembaga: AdminLembaga) => {
    setSelectedLembaga(lembaga);
    setForm(buildForm(lembaga));
    setSertifikatFile(null);
    setKtpFile(null);
    setActiveTab("informasi");

    try {
      const detail = await adminLembagaApi.getDetail(lembaga.lembaga_id);
      const merged = mergeLembagaData(lembaga, detail);
      setSelectedLembaga(merged);
      setForm(buildForm(merged));
      setLembagaList((rows) => rows.map((item) => (item.lembaga_id === merged.lembaga_id ? mergeLembagaData(item, merged) : item)));
    } catch (error) {
      showToast(getApiErrorMessage(error, "Gagal memuat detail lembaga budaya."), "error");
    }
  };

  const closeDetailView = () => {
    setSelectedLembaga(null);
    setResetForm({ password: "", confirm_password: "" });
  };

  const openFilePreview = async (path: string, fallbackTitle: string) => {
    const objectUrl = await fetchProtectedFileObjectUrl(path);
    setFilePreview({
      title: getFilePreviewTitle(path, fallbackTitle),
      url: objectUrl,
    });
  };

  const closeFilePreview = () => {
    setFilePreview(null);
  };

  const updateField = (key: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const saveInformasi = async () => {
    if (!selectedLembaga) return;
    setIsSaving(true);
    try {
      const updated = await adminLembagaApi.updateInformasi(selectedLembaga.lembaga_id, form, {
        sertifikat_file: sertifikatFile,
        file_ktp: ktpFile,
      });
      const merged = mergeLembagaData(selectedLembaga, updated);
      setSelectedLembaga(merged);
      setForm(buildForm(merged));
      setSertifikatFile(null);
      setKtpFile(null);
      setLembagaList((rows) => rows.map((item) => (item.lembaga_id === merged.lembaga_id ? mergeLembagaData(item, merged) : item)));
      showToast("Informasi lembaga berhasil diperbarui.", "success");
    } catch (error) {
      showToast(getApiErrorMessage(error, "Gagal memperbarui informasi lembaga."), "error");
    } finally {
      setIsSaving(false);
    }
  };

  const uploadAvatar = async (file: File | null) => {
    if (!selectedLembaga || !file) return;
    setIsSaving(true);
    try {
      const updated = await adminLembagaApi.uploadAvatar(selectedLembaga.lembaga_id, file);
      setSelectedLembaga(updated);
      setLembagaList((rows) => rows.map((item) => (item.lembaga_id === updated.lembaga_id ? updated : item)));
      showToast("Avatar lembaga berhasil diunggah.", "success");
    } catch (error) {
      showToast(getApiErrorMessage(error, "Gagal mengunggah avatar lembaga."), "error");
    } finally {
      setIsSaving(false);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    }
  };

  const resetPassword = async () => {
    if (!selectedLembaga) return;
    if (!resetForm.password || resetForm.password !== resetForm.confirm_password) {
      showToast("Password dan konfirmasi password harus sama.", "warning");
      return;
    }

    setIsSaving(true);
    try {
      await adminLembagaApi.resetPassword(selectedLembaga.lembaga_id, resetForm);
      setResetForm({ password: "", confirm_password: "" });
      showToast("Password lembaga berhasil direset.", "success");
    } catch (error) {
      showToast(getApiErrorMessage(error, "Gagal mereset password lembaga."), "error");
    } finally {
      setIsSaving(false);
    }
  };

  const deleteLembaga = async () => {
    if (!deleteTarget) return;
    setIsSaving(true);
    try {
      await adminLembagaApi.delete(deleteTarget.lembaga_id);
      setLembagaList((rows) => rows.filter((item) => item.lembaga_id !== deleteTarget.lembaga_id));
      if (selectedLembaga?.lembaga_id === deleteTarget.lembaga_id) closeDetailView();
      setDeleteTarget(null);
      showToast("Lembaga budaya berhasil dihapus.", "success");
    } catch (error) {
      showToast(getApiErrorMessage(error, "Gagal menghapus lembaga budaya."), "error");
    } finally {
      setIsSaving(false);
    }
  };

  const avatarPath = selectedLembaga?.avatar_url || selectedLembaga?.avatar;
  const pentasRows = getPengajuanList(selectedLembaga, 1);
  const hibahRows = getPengajuanList(selectedLembaga, 2);
  const regencyOptions = DIY_REGENCIES.map((item) => ({ id: item.id, label: item.nama ?? item.name ?? item.id }));
  const districtOptions = getDiyRegencyById(form.kabupaten_kota)?.districts.map((item) => ({ id: item.id, label: item.nama ?? item.name ?? item.id })) ?? [];
  const villageOptions = getDiyDistrictById(form.kabupaten_kota, form.kecamatan)?.villages.map((item) => ({ id: item.id, label: item.nama ?? item.name ?? item.id })) ?? [];

  return (
    <section className="h-full overflow-y-auto px-4 py-6 sm:px-6">
      <div className="mx-auto w-full max-w-237.5 pb-10 pt-6 lg:pt-7">
        {!selectedLembaga && (
          <>
            <div className="mb-8 flex flex-col gap-4">
              <h1 className="text-[28px] font-bold leading-10 text-[rgba(38,43,67,0.9)]">Lembaga Budaya</h1>
              <p className="text-[13px] leading-5 text-[rgba(38,43,67,0.9)]">
                Kelola akun, informasi lembaga, dan akses lembaga budaya yang terdaftar.
              </p>
            </div>

            <div className="overflow-hidden rounded-[10px] bg-white shadow-[0_4px_14px_0_rgba(38,43,67,0.16)]">
              <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex h-12 w-full items-center gap-2.5 rounded-lg border-2 border-[#c23513] px-4 text-[rgba(38,43,67,0.4)] sm:max-w-[400px]">
                  <SearchIcon />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Cari berdasarkan nama/NIK"
                    className="flex-1 bg-transparent text-[15px] leading-6 text-[rgba(38,43,67,0.9)] outline-none placeholder:text-[rgba(38,43,67,0.4)]"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setSortAsc((value) => !value)}
                  className="flex h-12 w-full items-center justify-center gap-2.5 rounded-lg border border-[#c23513] px-5 transition-colors hover:bg-[rgba(194,53,19,0.04)] sm:w-auto"
                >
                  <span className="text-[15px] font-medium leading-6 text-[#c23513]">{sortAsc ? "A-Z" : "Z-A"}</span>
                </button>
              </div>

              <div className="space-y-3 px-4 pb-4 md:hidden">
                {isLoading && (
                  <div className="rounded-lg border border-[rgba(38,43,67,0.08)] px-4 py-5 text-center text-[14px] text-[rgba(38,43,67,0.55)]">
                    Memuat data lembaga budaya...
                  </div>
                )}
                {!isLoading && filteredLembaga.length === 0 && (
                  <div className="rounded-lg border border-[rgba(38,43,67,0.08)] px-4 py-5 text-center text-[14px] text-[rgba(38,43,67,0.55)]">
                    Tidak ada lembaga budaya yang sesuai.
                  </div>
                )}
                {!isLoading &&
                  filteredLembaga.map((row) => (
                    <article key={row.lembaga_id} className="rounded-lg border border-[rgba(38,43,67,0.10)] bg-white p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[rgba(194,53,19,0.16)] text-[15px] font-semibold text-[#c23513]">
                          {initials(row.nama_lembaga)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="break-words text-[15px] font-semibold leading-5 text-[rgba(38,43,67,0.9)]">{row.nama_lembaga}</p>
                          <p className="mt-1 break-words text-[13px] leading-5 text-[rgba(38,43,67,0.45)]">{row.nik_lembaga || "-"}</p>
                        </div>
                        <StatusPill active={isActive(row)} />
                      </div>
                      <div className="mt-4 grid grid-cols-1 gap-3 text-[13px] leading-5 text-[rgba(38,43,67,0.68)]">
                        <p><span className="font-medium text-[rgba(38,43,67,0.9)]">Lokasi:</span> {getLocation(row)}</p>
                        <p><span className="font-medium text-[rgba(38,43,67,0.9)]">Jenis Lembaga:</span> {getJenisLembaga(row) || "-"}</p>
                        <p><span className="font-medium text-[rgba(38,43,67,0.9)]">Total Pengajuan:</span> {getTotalPengajuan(row)} Pengajuan</p>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => void openDetailView(row)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#fdb528] px-3 py-2 text-white transition-colors hover:bg-[#e09b1a]"
                        >
                          <PencilIcon />
                          <span className="text-[13px] font-medium">Detail</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(row)}
                          className="inline-flex items-center justify-center rounded-md bg-[#ff4d49] px-3 py-2 text-white transition-colors hover:bg-[#d93c39]"
                          aria-label={`Hapus ${row.nama_lembaga}`}
                        >
                          <DeleteIcon />
                        </button>
                      </div>
                    </article>
                  ))}
              </div>

              <div className="hidden overflow-x-auto md:block">
                <div className="min-w-[980px] lg:min-w-237.5">
                  <div className="flex h-12 border-b border-[rgba(38,43,67,0.12)] bg-[#f5f5f7]">
                    <TableHead className="w-[280px]" label="Nama Lembaga" />
                    <TableHead className="w-[180px]" label="Jenis Lembaga" centered />
                    <TableHead className="flex-1" label="Lokasi" centered />
                    <TableHead className="w-[200px]" label="Total Pengajuan" centered />
                    <TableHead className="w-[160px]" label="Status" centered />
                    <TableHead className="w-[160px]" label="Action" centered />
                  </div>

                  {isLoading && <EmptyRow text="Memuat data lembaga budaya..." />}
                  {!isLoading && filteredLembaga.length === 0 && <EmptyRow text="Tidak ada lembaga budaya yang sesuai." />}

                  {!isLoading &&
                    filteredLembaga.map((row, index) => (
                      <div
                        key={row.lembaga_id}
                        className={`flex h-[72px] items-center ${index < filteredLembaga.length - 1 ? "border-b border-[rgba(38,43,67,0.12)]" : ""}`}
                      >
                        <div className="flex w-[280px] items-center gap-4 px-5">
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[rgba(194,53,19,0.16)] text-[15px] font-semibold text-[#c23513]">
                            {initials(row.nama_lembaga)}
                          </div>
                          <div className="flex min-w-0 flex-col">
                            <p className="truncate text-[15px] font-medium leading-5 text-[rgba(38,43,67,0.9)]">{row.nama_lembaga}</p>
                            <p className="truncate text-[13px] leading-5 text-[rgba(38,43,67,0.4)]">{row.nik_lembaga || "-"}</p>
                          </div>
                        </div>
                        <div className="w-[180px] px-5">
                          <p className="truncate text-center text-[15px] font-medium leading-5 text-[rgba(38,43,67,0.7)]">{getJenisLembaga(row) || "-"}</p>
                        </div>
                        <div className="min-w-0 flex-1 px-5">
                          <p className="truncate text-center text-[15px] font-medium leading-5 text-[rgba(38,43,67,0.7)]">{getLocation(row)}</p>
                        </div>
                        <div className="w-[200px] px-5">
                          <p className="text-center text-[15px] font-medium leading-5 text-[rgba(38,43,67,0.7)]">{getTotalPengajuan(row)} Pengajuan</p>
                        </div>
                        <div className="flex w-[160px] justify-center px-5">
                          <StatusPill active={isActive(row)} />
                        </div>
                        <div className="flex w-[160px] items-center justify-center gap-2 px-5">
                          <button
                            type="button"
                            onClick={() => void openDetailView(row)}
                            className="flex items-center justify-center gap-1.5 rounded-md bg-[#fdb528] px-3 py-1.5 text-white transition-colors hover:bg-[#e09b1a]"
                          >
                            <PencilIcon />
                            <span className="text-[13px] font-medium">Detail</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(row)}
                            className="flex items-center justify-center rounded-md bg-[#ff4d49] p-1.5 text-white transition-colors hover:bg-[#d93c39]"
                            aria-label={`Hapus ${row.nama_lembaga}`}
                          >
                            <DeleteIcon />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </>
        )}

        {selectedLembaga && (
          <div className="flex flex-col gap-6">
            <div className="flex justify-start">
              <button
                type="button"
                onClick={closeDetailView}
                className="rounded-md border border-[rgba(38,43,67,0.16)] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#596077] transition hover:bg-[#f4f5f8]"
              >
                Kembali ke daftar
              </button>
            </div>

            <section className="rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-5 shadow-[0_4px_18px_rgba(38,43,67,0.08)]">
              <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
                  <div className="relative size-24 shrink-0">
                    <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-2xl bg-[#dce3fc] text-[32px] font-bold text-[#c23513]">
                      {avatarPath ? <ProtectedImage path={avatarPath} alt="" className="h-full w-full object-cover" /> : initials(selectedLembaga.nama_lembaga)}
                    </div>
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      disabled={isSaving}
                      className="absolute -bottom-2 -right-2 flex size-9 items-center justify-center rounded-full border-2 border-white bg-[#c23513] text-white shadow-[0_4px_14px_rgba(38,43,67,0.22)] transition-colors hover:bg-[#a62c10] disabled:cursor-not-allowed disabled:opacity-60"
                      aria-label="Ubah avatar lembaga"
                    >
                      <CameraIcon />
                    </button>
                  </div>
                  <div className="flex min-w-0 flex-col gap-2">
                    <h2 className="break-words text-[24px] font-semibold leading-8 text-[rgba(38,43,67,0.9)] sm:text-[26px]">{selectedLembaga.nama_lembaga}</h2>
                    <div className="flex flex-col gap-1 text-[15px] text-[rgba(38,43,67,0.7)] lg:flex-row lg:gap-6">
                      <p><span className="font-medium text-[rgba(38,43,67,0.9)]">NIK Lembaga:</span> {selectedLembaga.nik_lembaga || "-"}</p>
                      <p><span className="font-medium text-[rgba(38,43,67,0.9)]">Email:</span> {selectedLembaga.email || "-"}</p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(selectedLembaga)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#ff4d49] px-4 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#d93c39] sm:w-auto"
                >
                  <DeleteIcon /> Hapus Akun
                </button>
                <input ref={avatarInputRef} type="file" accept="image/*" className="sr-only" onChange={(event) => void uploadAvatar(event.target.files?.[0] ?? null)} />
              </div>
            </section>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:flex-wrap lg:gap-4">
              <TabButton active={activeTab === "informasi"} onClick={() => setActiveTab("informasi")} icon={<UserProfileIcon />} label="Informasi Akun" />
              <TabButton active={activeTab === "keamanan"} onClick={() => setActiveTab("keamanan")} icon={<LockIcon />} label="Keamanan Akun" />
              <TabButton active={activeTab === "pentas"} onClick={() => setActiveTab("pentas")} icon={<DocumentListIcon />} label="Riwayat Pengajuan Pentas" />
              <TabButton active={activeTab === "hibah"} onClick={() => setActiveTab("hibah")} icon={<BoxIcon />} label="Riwayat Pengajuan Hibah" />
            </div>

            {activeTab === "informasi" && (
              <section className="rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-5 shadow-[0_4px_18px_rgba(38,43,67,0.08)] sm:p-8">
                <p className="mb-4 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">Data Lembaga</p>
                <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <TextField label="Nama Lembaga" value={form.nama_lembaga} onChange={(value) => updateField("nama_lembaga", value)} />
                  <TextField label="NIK Lembaga" value={form.nik_lembaga} disabled onChange={(value) => updateField("nik_lembaga", value)} />
                  <TextField label="Jenis Lembaga" value={form.jenis_kesenian} onChange={(value) => updateField("jenis_kesenian", value)} />
                  <TextField label="Tanggal Berlaku" type="date" value={form.masa_berlaku_sampai} onChange={(value) => updateField("masa_berlaku_sampai", value)} />
                  <TextField label="Alamat" value={form.alamat} onChange={(value) => updateField("alamat", value)} />
                  <SelectField label="Provinsi" value={form.provinsi} options={[{ id: DIY_PROVINCE.id, label: DIY_PROVINCE.nama ?? DIY_PROVINCE.name ?? DIY_PROVINCE.id }]} placeholder="Pilih Provinsi" onChange={(value) => updateField("provinsi", value)} />
                  <SelectField label="Kota/Kabupaten" value={form.kabupaten_kota} options={regencyOptions} disabled={!form.provinsi} placeholder="Pilih Kota/Kabupaten" onChange={(value) => { updateField("kabupaten_kota", value); updateField("kecamatan", ""); updateField("kelurahan_desa", ""); }} />
                  <SelectField label="Kecamatan" value={form.kecamatan} options={districtOptions} disabled={!form.kabupaten_kota} placeholder="Pilih Kecamatan" onChange={(value) => { updateField("kecamatan", value); updateField("kelurahan_desa", ""); }} />
                  <SelectField label="Desa/Kelurahan" value={form.kelurahan_desa} options={villageOptions} disabled={!form.kecamatan} placeholder="Pilih Desa/Kelurahan" onChange={(value) => updateField("kelurahan_desa", value)} />
                  <TextField label="Kode Pos" value={form.kode_pos} onChange={(value) => updateField("kode_pos", value)} />
                  <FileField label="Sertifikat NIK" currentPath={getCurrentSertifikatPath(selectedLembaga)} onPreview={openFilePreview} onChange={setSertifikatFile} />
                </div>

                <p className="mb-4 mt-8 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">Data Kepala Lembaga</p>
                <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <TextField label="Nama Depan" value={form.kepala_nama_depan} onChange={(value) => updateField("kepala_nama_depan", value)} />
                  <TextField label="Nama Belakang" value={form.kepala_nama_belakang} onChange={(value) => updateField("kepala_nama_belakang", value)} />
                  <TextField label="NIK KTP" value={form.kepala_nik_ktp} onChange={(value) => updateField("kepala_nik_ktp", value)} />
                  <FileField label="Foto KTP" currentPath={selectedLembaga.kepala_file_ktp || selectedLembaga.file_ktp} onPreview={openFilePreview} onChange={setKtpFile} />
                </div>

                <p className="mb-4 mt-8 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">Informasi Akun</p>
                <div className="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <TextField label="Email" type="email" value={form.email} onChange={(value) => updateField("email", value)} />
                  <TextField label="Nomor HP" value={form.no_hp} onChange={(value) => updateField("no_hp", value)} />
                  <TextField label="Nomor Rekening" value={form.nomor_rekening} onChange={(value) => updateField("nomor_rekening", value)} />
                  <TextField label="Nama Pemegang Rekening" value={form.nama_pemegang_rekening} onChange={(value) => updateField("nama_pemegang_rekening", value)} />
                  <TextField label="Nama Bank" value={form.nama_bank} onChange={(value) => updateField("nama_bank", value)} />
                </div>

                <div className="flex flex-col-reverse gap-3 pt-4 sm:flex-row sm:justify-end">
                  <button type="button" onClick={() => setForm(buildForm(selectedLembaga))} className="rounded-lg bg-[#ffebee] px-6 py-2.5 text-[14px] font-medium text-[#ff4d49] transition-colors hover:bg-[#ffcdd2]">
                    Batal
                  </button>
                  <button type="button" onClick={() => void saveInformasi()} disabled={isSaving} className="rounded-lg bg-[#c23513] px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#a62c10] disabled:opacity-60">
                    {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
                  </button>
                </div>
              </section>
            )}

            {activeTab === "keamanan" && (
              <div className="flex flex-col gap-4">
                <section className="rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-5 shadow-[0_4px_18px_rgba(38,43,67,0.08)] sm:p-8">
                  <h3 className="mb-6 text-[16px] font-semibold text-[rgba(38,43,67,0.9)]">Reset Password</h3>
                  <div className="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <PasswordField label="Password Baru" value={resetForm.password} visible={showResetPassword} onToggleVisible={() => setShowResetPassword((current) => !current)} onChange={(value) => setResetForm((current) => ({ ...current, password: value }))} />
                    <PasswordField label="Konfirmasi Password Baru" value={resetForm.confirm_password} visible={showResetConfirmPassword} onToggleVisible={() => setShowResetConfirmPassword((current) => !current)} onChange={(value) => setResetForm((current) => ({ ...current, confirm_password: value }))} />
                  </div>
                  <div className="flex flex-col gap-3 sm:flex-row sm:justify-start">
                    <button type="button" onClick={() => void resetPassword()} disabled={isSaving} className="rounded-lg bg-[#c23513] px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#a62c10] disabled:opacity-60">
                      Simpan Password
                    </button>
                    <button type="button" onClick={() => { setResetForm({ password: "", confirm_password: "" }); setShowResetPassword(false); setShowResetConfirmPassword(false); }} className="rounded-lg border border-[rgba(38,43,67,0.2)] bg-white px-6 py-2.5 text-[14px] font-medium text-[rgba(38,43,67,0.7)] transition-colors hover:bg-[rgba(38,43,67,0.04)]">
                      Reset
                    </button>
                  </div>
                </section>
              </div>
            )}

            {activeTab === "pentas" && <RiwayatPengajuan title="Riwayat Pengajuan Pentas" rows={pentasRows} />}
            {activeTab === "hibah" && <RiwayatPengajuan title="Riwayat Pengajuan Hibah" rows={hibahRows} />}
          </div>
        )}
      </div>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-[0_20px_60px_rgba(0,0,0,0.2)]">
            <h2 className="text-[18px] font-semibold text-[rgba(38,43,67,0.9)]">Hapus lembaga budaya?</h2>
            <p className="mt-2 text-[14px] leading-6 text-[rgba(38,43,67,0.65)]">
              Akun {deleteTarget.nama_lembaga} akan dihapus dari sistem.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setDeleteTarget(null)} className="rounded-lg border border-[rgba(38,43,67,0.2)] px-5 py-2 text-[14px] font-medium text-[rgba(38,43,67,0.7)]">
                Batal
              </button>
              <button type="button" onClick={() => void deleteLembaga()} disabled={isSaving} className="rounded-lg bg-[#ff4d49] px-5 py-2 text-[14px] font-medium text-white disabled:opacity-60">
                {isSaving ? "Menghapus..." : "Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
      <FilePreviewModal preview={filePreview} onClose={closeFilePreview} />
    </section>
  );
}

function TableHead({ label, className, centered = false }: { label: string; className: string; centered?: boolean }) {
  return (
    <div className={`flex min-w-0 items-center p-2 sm:p-5 ${className}`}>
      <p className={`min-w-0 flex-1 whitespace-normal text-[12px] font-medium uppercase leading-5 tracking-[0.2px] text-[rgba(38,43,67,0.9)] sm:whitespace-nowrap sm:text-[13px] ${centered ? "text-center" : ""}`}>{label}</p>
      <div className="h-3.5 w-0.5 shrink-0 bg-[rgba(38,43,67,0.12)]" />
    </div>
  );
}

function EmptyRow({ text }: { text: string }) {
  return (
    <div className="flex h-24 items-center justify-center border-b border-[rgba(38,43,67,0.08)] px-5 text-[14px] text-[rgba(38,43,67,0.55)]">
      {text}
    </div>
  );
}

function StatusPill({ active }: { active: boolean }) {
  return active ? (
    <span className="inline-flex items-center justify-center whitespace-nowrap rounded-full bg-[#72e128] px-[18px] py-[4px] text-[13px] font-medium text-white shadow-sm">
      Aktif
    </span>
  ) : (
    <span className="inline-flex items-center justify-center whitespace-nowrap rounded-full bg-[#ff4d49] px-[18px] py-[4px] text-[13px] font-medium text-white shadow-sm">
      Non-Aktif
    </span>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-w-0 items-center justify-center gap-2 rounded-lg border px-5 py-2.5 text-[14px] font-medium transition-colors ${
        active ? "border-[#c23513] bg-[#c23513] text-white" : "border-[#c23513] bg-white text-[#c23513] hover:bg-[rgba(194,53,19,0.04)]"
      }`}
    >
      {icon} {label}
    </button>
  );
}

function RiwayatPengajuan({ title, rows }: { title: string; rows: AdminLembagaRiwayatPengajuan[] }) {
  const approved = rows.filter((item) => item.status === "DISETUJUI" || item.status === "SELESAI").length;
  const rejected = rows.filter((item) => item.status === "DITOLAK").length;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SummaryCard label="Pengajuan Disetujui" value={approved} tone="success" />
        <SummaryCard label="Pengajuan Ditolak" value={rejected} tone="danger" />
      </div>

      <div className="overflow-hidden rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white shadow-[0_4px_18px_rgba(38,43,67,0.08)]">
        <div className="border-b border-[rgba(38,43,67,0.12)] p-5">
          <h3 className="text-[15px] font-semibold text-[rgba(38,43,67,0.9)]">{title}</h3>
        </div>
        <div className="space-y-3 p-4 md:hidden">
          {rows.length === 0 && (
            <div className="rounded-lg border border-[rgba(38,43,67,0.08)] px-4 py-5 text-center text-[14px] text-[rgba(38,43,67,0.55)]">
              Belum ada riwayat pengajuan untuk kategori ini.
            </div>
          )}
          {rows.map((row) => (
            <article key={row.pengajuan_id} className="rounded-lg border border-[rgba(38,43,67,0.10)] p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="break-words text-[14px] font-semibold leading-5 text-[rgba(38,43,67,0.9)]">
                    {row.nama_kegiatan || row.judul_kegiatan || row.jenis_kegiatan || "-"}
                  </p>
                  <p className="mt-1 text-[13px] leading-5 text-[rgba(38,43,67,0.55)]">{formatDate(row.tanggal_pengajuan)}</p>
                </div>
                <span className={`inline-flex shrink-0 items-center justify-center rounded-full px-3 py-1 text-[12px] font-medium ${row.status === "DITOLAK" ? "bg-[#ffebee] text-[#f44336]" : "bg-[#e8f5e9] text-[#4caf50]"}`}>
                  {getStatusLabel(row.status)}
                </span>
              </div>
              <p className="mt-3 break-words text-[13px] leading-5 text-[rgba(38,43,67,0.68)]">
                <span className="font-medium text-[rgba(38,43,67,0.9)]">Paket Disetujui:</span> {row.paket_disetujui || row.paket_fasilitasi?.nama_paket || "-"}
              </p>
              <Link href={`/dashboard/admin/status/${row.pengajuan_id}`} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#c23513] px-4 py-2 text-[13px] font-medium text-[#c23513] transition-colors hover:bg-[rgba(194,53,19,0.04)]">
                Lihat detail
                <ArrowUpRightIcon />
              </Link>
            </article>
          ))}
        </div>
        <div className="hidden overflow-hidden md:block">
          <div className="w-full">
            <div className="grid h-12 grid-cols-[minmax(0,1.75fr)_minmax(0,1.45fr)_minmax(0,0.85fr)_minmax(0,1.15fr)_88px] border-b border-[rgba(38,43,67,0.12)] bg-[#f5f5f7]">
              <TableHead className="min-w-0" label="Nama Kegiatan" />
              <TableHead className="min-w-0" label="Tanggal Pengajuan" />
              <TableHead className="min-w-0" label="Status" />
              <TableHead className="min-w-0" label="Paket Disetujui" />
              <TableHead className="min-w-0 px-2 sm:px-3" label="Detail" centered />
            </div>

            {rows.length === 0 && <EmptyRow text="Belum ada riwayat pengajuan untuk kategori ini." />}
            {rows.map((row, index) => (
              <div key={row.pengajuan_id} className={`grid h-[60px] grid-cols-[minmax(0,1.75fr)_minmax(0,1.45fr)_minmax(0,0.85fr)_minmax(0,1.15fr)_88px] items-center ${index < rows.length - 1 ? "border-b border-[rgba(38,43,67,0.08)]" : ""}`}>
                <div className="min-w-0 px-2 sm:px-5">
                  <p className="truncate text-[14px] font-semibold text-[rgba(38,43,67,0.9)]">{row.nama_kegiatan || row.judul_kegiatan || row.jenis_kegiatan || "-"}</p>
                </div>
                <div className="min-w-0 px-2 sm:px-5">
                  <p className="truncate text-[14px] text-[rgba(38,43,67,0.7)]">{formatDate(row.tanggal_pengajuan)}</p>
                </div>
                <div className="min-w-0 px-2 sm:px-5">
                  <span className={`inline-flex max-w-full items-center justify-center truncate rounded-full px-3 py-1 text-[12px] font-medium ${row.status === "DITOLAK" ? "bg-[#ffebee] text-[#f44336]" : "bg-[#e8f5e9] text-[#4caf50]"}`}>
                    {getStatusLabel(row.status)}
                  </span>
                </div>
                <div className="min-w-0 px-2 sm:px-5">
                  <p className="truncate text-[14px] text-[rgba(38,43,67,0.7)]">{row.paket_disetujui || row.paket_fasilitasi?.nama_paket || "-"}</p>
                </div>
                <div className="flex min-w-0 justify-center px-1 sm:px-2">
                  <Link href={`/dashboard/admin/status/${row.pengajuan_id}`} className="flex items-center justify-center rounded p-2 text-[#c23513] transition-colors hover:bg-[#f4f5f8]" aria-label="Lihat detail pengajuan">
                    <ArrowUpRightIcon />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, tone }: { label: string; value: number; tone: "success" | "danger" }) {
  return (
    <div className="flex flex-col rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-6 shadow-[0_4px_18px_rgba(38,43,67,0.08)]">
      <div className="mb-2 flex items-center gap-4">
        <span className={`flex size-8 items-center justify-center rounded-full ${tone === "success" ? "bg-[#e8f5e9] text-[#4caf50]" : "bg-[#ffebee] text-[#f44336]"}`}>
          {tone === "success" ? "✓" : "×"}
        </span>
        <span className="text-[28px] font-bold text-[rgba(38,43,67,0.9)]">{value}</span>
      </div>
      <p className="text-[13px] font-medium text-[rgba(38,43,67,0.7)]">{label}</p>
    </div>
  );
}
