"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { authApi, lembagaApi } from "@/app/lib/api";
import { useAuth } from "@/app/lib/auth-context";
import { useToast } from "@/app/lib/toast-context";
import { displayDiyRegionValue } from "@/app/lib/diy-wilayah";
import { fetchProtectedFileObjectUrl } from "@/app/lib/file-url";
import { bankAccountNumberSchema, digitsOnly, phoneNumberInputValue, phoneNumberSchema } from "@/app/lib/form-schemas";
import { FilePreviewBadge, FilePreviewModal, FileUploadButton, isImagePreviewPath, releaseFilePreview, type FilePreviewState } from "@/app/dashboard/components/file-preview";
import { getCurrentSertifikatPath } from "@/app/lib/lembaga-files";
import { getKepalaKtpPath, getKepalaNik } from "@/app/lib/lembaga-profile";
import { formatDateWib } from "@/app/lib/profile-display";
import type { Lembaga, SafeUser, UpdateMyProfileDto } from "@/app/lib/types";
import bankList from "@/list_banks.json";

type ProfileForm = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
};

type LembagaAccountForm = {
  nomorRekening: string;
  namaPemegangRekening: string;
  namaBank: string;
};

type KepalaForm = {
  namaDepan: string;
  namaBelakang: string;
  nikKepala: string;
};

const EMPTY_FORM: ProfileForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
};

const EMPTY_PASSWORD_FORM = {
  currentPassword: "",
  password: "",
  confirmPassword: "",
};

const EMPTY_LEMBAGA_ACCOUNT_FORM: LembagaAccountForm = {
  nomorRekening: "",
  namaPemegangRekening: "",
  namaBank: "",
};

const EMPTY_KEPALA_FORM: KepalaForm = {
  namaDepan: "",
  namaBelakang: "",
  nikKepala: "",
};

type ProfileView = SafeUser & {
  fallback_first_name?: string | null;
  fallback_last_name?: string | null;
};

type ProfileTab = "informasi" | "lembaga" | "kepala" | "keamanan";

function getApiErrorMessage(error: unknown, fallback: string) {
  const apiErr = error as { message?: string | string[] };
  if (Array.isArray(apiErr?.message)) return apiErr.message.join(". ");
  if (typeof apiErr?.message === "string" && apiErr.message.trim()) return apiErr.message;
  return fallback;
}

function getFirstName(user: ProfileView | null) {
  return user?.first_name?.trim() || user?.fallback_first_name?.trim() || "";
}

function getLastName(user: ProfileView | null) {
  return user?.last_name?.trim() || user?.fallback_last_name?.trim() || "";
}

function toProfileForm(user: ProfileView): ProfileForm {
  return {
    firstName: getFirstName(user),
    lastName: getLastName(user),
    email: user.email ?? "",
    phone: user.no_telp ?? "",
    address: user.address ?? "",
  };
}

function getProfileInitial(user: ProfileView | null, fallbackEmail?: string) {
  const fullName = `${getFirstName(user)} ${getLastName(user)}`.trim();
  if (fullName) return fullName.charAt(0).toUpperCase();
  const email = user?.email ?? fallbackEmail ?? "";
  if (email) return email.charAt(0).toUpperCase();
  return "U";
}

function getAccountDisplayName(profile: ProfileView | null, lembaga: Lembaga | null, fallbackEmail?: string) {
  if (profile?.role === "LEMBAGA") {
    const lembagaName = lembaga?.nama_lembaga?.trim();
    if (lembagaName) return lembagaName;
  }

  const fullName = `${getFirstName(profile)} ${getLastName(profile)}`.trim();
  return fullName || profile?.email || fallbackEmail || "User";
}

function getAccountPhone(profile: ProfileView | null, lembaga: Lembaga | null) {
  return profile?.no_telp?.trim() || lembaga?.no_hp?.trim() || "";
}

function withLembagaNameFallback(user: SafeUser, lembaga: Lembaga | null): ProfileView {
  const kepala = lembaga?.kepala_lembaga;
  return {
    ...user,
    fallback_first_name: kepala?.nama_depan ?? lembaga?.kepala_nama_depan ?? null,
    fallback_last_name: kepala?.nama_belakang ?? lembaga?.kepala_nama_belakang ?? null,
  };
}

function toLembagaAccountForm(lembaga: Lembaga | null): LembagaAccountForm {
  return {
    nomorRekening: digitsOnly(lembaga?.nomor_rekening ?? ""),
    namaPemegangRekening: lembaga?.nama_pemegang_rekening ?? "",
    namaBank: lembaga?.nama_bank ?? "",
  };
}

function toKepalaForm(lembaga: Lembaga | null): KepalaForm {
  return {
    namaDepan: lembaga?.kepala_lembaga?.nama_depan ?? lembaga?.kepala_nama_depan ?? "",
    namaBelakang: lembaga?.kepala_lembaga?.nama_belakang ?? lembaga?.kepala_nama_belakang ?? "",
    nikKepala: getKepalaNik(lembaga),
  };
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

function BoxIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="m3.27 6.96 8.73 5.04 8.73-5.04M12 22.08V12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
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

function TextField({
  label,
  value,
  type = "text",
  inputMode,
  pattern,
  onChange,
}: {
  label: string;
  value: string;
  type?: string;
  inputMode?: "text" | "tel" | "numeric" | "decimal" | "email" | "url" | "search" | "none";
  pattern?: string;
  onChange: (value: string) => void;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="relative">
      <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
        {label}
      </label>
      <input
        type={isPassword && showPassword ? "text" : type}
        inputMode={inputMode}
        pattern={pattern}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`h-[52px] w-full rounded-lg border border-[rgba(38,43,67,0.16)] bg-transparent px-4 text-[15px] text-[rgba(38,43,67,0.9)] outline-none transition-colors focus:border-[#c23513] ${isPassword ? "pr-12" : ""}`}
      />
      {isPassword ? (
        <button
          type="button"
          onClick={() => setShowPassword((current) => !current)}
          className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-[rgba(38,43,67,0.55)] transition-colors hover:bg-[rgba(38,43,67,0.06)] hover:text-[rgba(38,43,67,0.9)]"
          aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
        >
          {showPassword ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M3 3l18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M10.7 5.08A9.77 9.77 0 0 1 12 5c5 0 9 4 10 7a12.86 12.86 0 0 1-3.08 4.68M6.6 6.6A12.31 12.31 0 0 0 2 12c1 3 5 7 10 7a9.8 9.8 0 0 0 4.01-.85" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M9.88 9.88A3 3 0 0 0 14.12 14.12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
              <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" stroke="currentColor" strokeWidth="2" />
            </svg>
          )}
        </button>
      ) : null}
    </div>
  );
}

function SelectField({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return (
    <div className="relative">
      <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
        {label}
      </label>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-[52px] w-full appearance-none rounded-lg border border-[rgba(38,43,67,0.16)] bg-white px-4 pr-10 text-[15px] text-[rgba(38,43,67,0.9)] outline-none transition-colors focus:border-[#c23513]"
      >
        <option value="" disabled>Pilih {label}</option>
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[rgba(38,43,67,0.45)]">›</span>
    </div>
  );
}

function FileActionField({
  label,
  currentPath,
  fallbackLabel,
  fileName,
  onPreview,
  onChange,
}: {
  label: string;
  currentPath?: string | null;
  fallbackLabel: string;
  fileName?: string;
  onPreview: (path: string, title: string) => void | Promise<void>;
  onChange?: (file: File | null) => void;
}) {
  const hasCurrentFile = Boolean(currentPath);
  const [isOpening, setIsOpening] = useState(false);

  return (
    <div className="relative">
      <p className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
        {label}
      </p>
      <div className="flex min-h-[52px] flex-col gap-3 rounded-lg border border-[rgba(38,43,67,0.16)] bg-white px-4 py-3 text-[15px] text-[rgba(38,43,67,0.9)] sm:flex-row sm:items-center sm:justify-between">
        {hasCurrentFile ? (
          <FilePreviewBadge
            isLoading={isOpening}
            onClick={async () => {
              if (!currentPath) return;
              setIsOpening(true);
              try {
                await onPreview(currentPath, fallbackLabel);
              } finally {
                setIsOpening(false);
              }
            }}
          />
        ) : (
          <span className="text-[13px] text-[rgba(38,43,67,0.45)]">Belum ada file</span>
        )}
        <div className="flex shrink-0 flex-wrap gap-2">
          {onChange ? (
            <FileUploadButton accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/*" onChange={onChange}>
              {fileName || "Upload ulang"}
            </FileUploadButton>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function InfoField({ label, value }: { label: string; value: string }) {
  const lockedTooltip = "Data ini dikunci. Hubungi Kantor Dinas Kebudayaan yogyakarta untuk melakukan perubahan";

  return (
    <div className="group relative" title={lockedTooltip}>
      <p className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
        {label}
      </p>
      <div className="flex min-h-[52px] cursor-not-allowed items-center rounded-lg border border-[rgba(38,43,67,0.16)] bg-[rgba(38,43,67,0.03)] px-4 text-[15px] text-[rgba(38,43,67,0.9)]">
        <span className="min-w-0 break-words">{value || "-"}</span>
      </div>
      <div className="pointer-events-none absolute left-3 top-[calc(100%+8px)] z-20 hidden max-w-[280px] rounded-lg bg-[rgba(38,43,67,0.94)] px-3 py-2 text-[12px] leading-5 text-white shadow-[0_8px_24px_rgba(38,43,67,0.18)] group-hover:block group-focus-within:block">
        {lockedTooltip}
      </div>
    </div>
  );
}

export default function MyProfilePage() {
  const { showToast } = useToast();
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState<ProfileView | null>(null);
  const [lembagaProfile, setLembagaProfile] = useState<Lembaga | null>(null);
  const [editForm, setEditForm] = useState<ProfileForm>(EMPTY_FORM);
  const [lembagaAccountForm, setLembagaAccountForm] = useState<LembagaAccountForm>(EMPTY_LEMBAGA_ACCOUNT_FORM);
  const [kepalaForm, setKepalaForm] = useState<KepalaForm>(EMPTY_KEPALA_FORM);
  const [passwordForm, setPasswordForm] = useState(EMPTY_PASSWORD_FORM);
  const [ktpFile, setKtpFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [submittingEdit, setSubmittingEdit] = useState(false);
  const [submittingLembagaAccount, setSubmittingLembagaAccount] = useState(false);
  const [submittingKepala, setSubmittingKepala] = useState(false);
  const [submittingPassword, setSubmittingPassword] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [lembagaAccountError, setLembagaAccountError] = useState<string | null>(null);
  const [kepalaError, setKepalaError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ProfileTab>("informasi");
  const [filePreview, setFilePreview] = useState<FilePreviewState | null>(null);

  const bankOptions = useMemo(() => bankList.data.filter((bank) => bank.is_active).map((bank) => bank.label), []);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const me = await authApi.getMe();
      let lembaga: Lembaga | null = null;

      if (me.role === "LEMBAGA") {
        lembaga = await lembagaApi.getMe().catch(() => null);
      }

      const profileView = withLembagaNameFallback(me, lembaga);
      setLembagaProfile(lembaga);
      setProfile(profileView);
      setEditForm(toProfileForm(profileView));
      setLembagaAccountForm(toLembagaAccountForm(lembaga));
      setKepalaForm(toKepalaForm(lembaga));
      setKtpFile(null);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Gagal memuat data profil."), "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    return () => releaseFilePreview(filePreview);
  }, [filePreview]);

  const displayName = useMemo(() => {
    return getAccountDisplayName(profile, lembagaProfile, user?.email);
  }, [lembagaProfile, profile, user?.email]);

  const profileInitial = useMemo(() => displayName.trim().charAt(0).toUpperCase() || getProfileInitial(profile, user?.email), [displayName, profile, user?.email]);

  const accountPhone = useMemo(() => getAccountPhone(profile, lembagaProfile), [lembagaProfile, profile]);

  const roleLabel =
    profile?.role === "SUPER_ADMIN"
      ? "Super Admin"
      : profile?.role === "ADMIN"
        ? "Admin"
        : profile?.role === "LEMBAGA"
          ? "Lembaga Budaya"
          : "User";

  const handleEditSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile) return;

    setEditError(null);

    if (!editForm.email.trim()) {
      setEditError("Email wajib diisi.");
      return;
    }

    const phoneResult = phoneNumberSchema.safeParse(editForm.phone);
    if (editForm.phone.trim() && !phoneResult.success) {
      setEditError(phoneResult.error.issues[0]?.message ?? "Nomor HP tidak valid.");
      return;
    }

    const payload: UpdateMyProfileDto = {
      first_name: editForm.firstName.trim(),
      last_name: editForm.lastName.trim(),
      email: editForm.email.trim().toLowerCase(),
      no_telp: editForm.phone.trim(),
      address: editForm.address.trim(),
    };

    setSubmittingEdit(true);
    try {
      const updated = await authApi.updateMe(payload);
      const profileView = withLembagaNameFallback(updated, lembagaProfile);
      setProfile(profileView);
      setEditForm(toProfileForm(profileView));
      await refreshUser();
      showToast("Profil berhasil diperbarui.", "success");
    } catch (err) {
      setEditError(getApiErrorMessage(err, "Gagal memperbarui profil."));
    } finally {
      setSubmittingEdit(false);
    }
  };

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError(null);

    if (!passwordForm.currentPassword.trim() || !passwordForm.password.trim() || !passwordForm.confirmPassword.trim()) {
      setPasswordError("Semua kolom password wajib diisi.");
      return;
    }

    if (passwordForm.password.length < 8) {
      setPasswordError("Password baru minimal 8 karakter.");
      return;
    }

    if (passwordForm.password !== passwordForm.confirmPassword) {
      setPasswordError("Password baru dan konfirmasi password tidak cocok.");
      return;
    }

    setSubmittingPassword(true);
    try {
      await authApi.changePassword({
        current_password: passwordForm.currentPassword,
        password: passwordForm.password,
        confirm_password: passwordForm.confirmPassword,
      });
      setPasswordForm(EMPTY_PASSWORD_FORM);
      showToast("Password berhasil diperbarui.", "success");
    } catch (err) {
      setPasswordError(getApiErrorMessage(err, "Gagal memperbarui password."));
    } finally {
      setSubmittingPassword(false);
    }
  };

  const handleLembagaAccountSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!lembagaProfile) return;
    setLembagaAccountError(null);

    if (!lembagaAccountForm.namaPemegangRekening.trim() || !lembagaAccountForm.namaBank.trim()) {
      setLembagaAccountError("Nama pemegang rekening dan nama bank wajib diisi.");
      return;
    }

    const bankAccountNumberResult = bankAccountNumberSchema.safeParse(lembagaAccountForm.nomorRekening);
    if (!bankAccountNumberResult.success) {
      setLembagaAccountError(
        bankAccountNumberResult.error.issues[0]?.message ?? "Nomor rekening tidak valid.",
      );
      return;
    }

    setSubmittingLembagaAccount(true);
    try {
      const updated = await lembagaApi.updateMe({
        nomor_rekening: lembagaAccountForm.nomorRekening.trim(),
        nama_pemegang_rekening: lembagaAccountForm.namaPemegangRekening.trim(),
        nama_bank: lembagaAccountForm.namaBank.trim(),
      });
      setLembagaProfile(updated);
      setLembagaAccountForm(toLembagaAccountForm(updated));
      showToast("Informasi akun lembaga berhasil diperbarui.", "success");
    } catch (err) {
      setLembagaAccountError(getApiErrorMessage(err, "Gagal memperbarui informasi akun lembaga."));
    } finally {
      setSubmittingLembagaAccount(false);
    }
  };

  const handleKepalaSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setKepalaError(null);

    if (!kepalaForm.namaDepan.trim() || !kepalaForm.namaBelakang.trim() || !kepalaForm.nikKepala.trim()) {
      setKepalaError("Nama depan, nama belakang, dan NIK kepala wajib diisi.");
      return;
    }

    if (kepalaForm.nikKepala.trim().length !== 16) {
      setKepalaError("NIK kepala lembaga harus 16 karakter.");
      return;
    }

    setSubmittingKepala(true);
    try {
      await lembagaApi.updateKepalaLembaga({
        nama_depan: kepalaForm.namaDepan.trim(),
        nama_belakang: kepalaForm.namaBelakang.trim(),
        nik_ktp: kepalaForm.nikKepala.trim(),
      }, ktpFile ?? undefined);
      const refreshed = await lembagaApi.getMe();
      setLembagaProfile(refreshed);
      setKepalaForm(toKepalaForm(refreshed));
      setKtpFile(null);
      showToast("Data kepala lembaga berhasil diperbarui.", "success");
    } catch (err) {
      setKepalaError(getApiErrorMessage(err, "Gagal memperbarui data kepala lembaga."));
    } finally {
      setSubmittingKepala(false);
    }
  };

  const handleKtpChange = (file: File | null) => {
    setKtpFile(file);
    setKepalaError(null);
  };

  const openFilePreview = async (path: string, title: string) => {
    try {
      const objectUrl = await fetchProtectedFileObjectUrl(path);
      setFilePreview((current) => {
        releaseFilePreview(current);
        return { title, url: objectUrl, isImage: isImagePreviewPath(path) || isImagePreviewPath(title) };
      });
    } catch (err) {
      showToast(getApiErrorMessage(err, "Gagal membuka file."), "error");
    }
  };

  const closeFilePreview = () => {
    setFilePreview((current) => {
      releaseFilePreview(current);
      return null;
    });
  };

  return (
    <div className="h-full overflow-y-auto px-4 py-4 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto flex w-full max-w-225 flex-col gap-6">
        {loading ? (
          <section className="rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-6 text-[14px] text-[#7a8398] shadow-[0_4px_18px_rgba(38,43,67,0.08)]">
            Memuat data profil...
          </section>
        ) : profile ? (
          <>
            <section className="rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-5 shadow-[0_4px_18px_rgba(38,43,67,0.08)]">
              <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
                  <div
                    className="flex size-24 shrink-0 items-center justify-center rounded-2xl bg-[#dce3fc] text-[32px] font-bold text-[#c23513]"
                    aria-label={`Avatar profil ${displayName}`}
                  >
                    {profileInitial}
                  </div>
                  <div className="flex min-w-0 flex-col gap-2">
                    <h2 className="break-words text-[24px] font-semibold leading-8 text-[rgba(38,43,67,0.9)] sm:text-[26px]">
                      {displayName}
                    </h2>
                    <div className="flex flex-col gap-1 text-[15px] text-[rgba(38,43,67,0.7)] lg:flex-row lg:gap-6">
                      <p>
                        <span className="font-medium text-[rgba(38,43,67,0.9)]">Email:</span> {profile.email || "-"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:flex-wrap lg:gap-4">
              <TabButton active={activeTab === "informasi"} onClick={() => setActiveTab("informasi")} icon={<UserProfileIcon />} label="Informasi Akun" />
              {profile.role === "LEMBAGA" ? (
                <>
                  <TabButton active={activeTab === "lembaga"} onClick={() => setActiveTab("lembaga")} icon={<BoxIcon />} label="Data Lembaga" />
                  <TabButton active={activeTab === "kepala"} onClick={() => setActiveTab("kepala")} icon={<UserProfileIcon />} label="Data Kepala Lembaga" />
                </>
              ) : (
                <TabButton active={activeTab === "keamanan"} onClick={() => setActiveTab("keamanan")} icon={<LockIcon />} label="Keamanan Akun" />
              )}
            </div>

            {activeTab === "informasi" && profile.role === "LEMBAGA" ? (
              <section className="rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-5 shadow-[0_4px_18px_rgba(38,43,67,0.08)] sm:p-8">
                <p className="mb-4 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">Informasi Akun Lembaga</p>
                <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <InfoField label="Email" value={profile.email || "-"} />
                  <InfoField label="Nomor HP" value={accountPhone || "-"} />
                </div>

                <form onSubmit={handlePasswordSubmit} className="mb-8 border-t border-[rgba(38,43,67,0.1)] pt-6">
                  <p className="mb-4 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">Ganti Password</p>
                  <div className="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <TextField
                      label="Password Lama"
                      type="password"
                      value={passwordForm.currentPassword}
                      onChange={(value) => setPasswordForm((prev) => ({ ...prev, currentPassword: value }))}
                    />
                    <TextField
                      label="Password Baru"
                      type="password"
                      value={passwordForm.password}
                      onChange={(value) => setPasswordForm((prev) => ({ ...prev, password: value }))}
                    />
                    <TextField
                      label="Konfirmasi Password Baru"
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={(value) => setPasswordForm((prev) => ({ ...prev, confirmPassword: value }))}
                    />
                  </div>

                  {passwordError && <p className="text-[12px] text-[#c23513]">{passwordError}</p>}

                  <div className="flex flex-col-reverse gap-3 pt-4 sm:flex-row sm:justify-end">
                    <button
                      type="submit"
                      disabled={submittingPassword}
                      className="rounded-lg bg-[#c23513] px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#a62c10] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submittingPassword ? "Menyimpan..." : "Ganti Password"}
                    </button>
                  </div>
                </form>

                <form onSubmit={handleLembagaAccountSubmit} className="border-t border-[rgba(38,43,67,0.1)] pt-6">
                  <p className="mb-4 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">Data Rekening</p>
                  <div className="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <TextField label="Nomor Rekening" type="tel" inputMode="numeric" pattern="[0-9]*" value={lembagaAccountForm.nomorRekening} onChange={(value) => setLembagaAccountForm((prev) => ({ ...prev, nomorRekening: digitsOnly(value) }))} />
                    <TextField label="Nama Pemegang Rekening" value={lembagaAccountForm.namaPemegangRekening} onChange={(value) => setLembagaAccountForm((prev) => ({ ...prev, namaPemegangRekening: value }))} />
                    <SelectField label="Nama Bank" value={lembagaAccountForm.namaBank} options={bankOptions} onChange={(value) => setLembagaAccountForm((prev) => ({ ...prev, namaBank: value }))} />
                  </div>

                  {lembagaAccountError && <p className="text-[12px] text-[#c23513]">{lembagaAccountError}</p>}

                  <div className="flex flex-col-reverse gap-3 pt-4 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setLembagaAccountError(null);
                        setLembagaAccountForm(toLembagaAccountForm(lembagaProfile));
                      }}
                      className="rounded-lg bg-[#ffebee] px-6 py-2.5 text-[14px] font-medium text-[#ff4d49] transition-colors hover:bg-[#ffcdd2]"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={submittingLembagaAccount}
                      className="rounded-lg bg-[#c23513] px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#a62c10] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submittingLembagaAccount ? "Menyimpan..." : "Simpan Rekening"}
                    </button>
                  </div>
                </form>
              </section>
            ) : null}

            {activeTab === "informasi" && profile.role !== "LEMBAGA" ? (
              <form onSubmit={handleEditSubmit} className="rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-5 shadow-[0_4px_18px_rgba(38,43,67,0.08)] sm:p-8">
                <p className="mb-4 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">Data Profil</p>
                <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <TextField label="Nama Depan" value={editForm.firstName} onChange={(value) => setEditForm((prev) => ({ ...prev, firstName: value }))} />
                  <TextField label="Nama Belakang" value={editForm.lastName} onChange={(value) => setEditForm((prev) => ({ ...prev, lastName: value }))} />
                  <TextField label="Email" type="email" value={editForm.email} onChange={(value) => setEditForm((prev) => ({ ...prev, email: value }))} />
                  <TextField label="Nomor HP" inputMode="numeric" pattern="08[0-9]*" value={editForm.phone} onChange={(value) => setEditForm((prev) => ({ ...prev, phone: phoneNumberInputValue(value) }))} />
                  <TextField label="Alamat" value={editForm.address} onChange={(value) => setEditForm((prev) => ({ ...prev, address: value }))} />
                  <InfoField label="Role" value={roleLabel} />
                </div>

                {editError && <p className="text-[12px] text-[#c23513]">{editError}</p>}

                <div className="flex flex-col-reverse gap-3 pt-4 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setEditError(null);
                      setEditForm(toProfileForm(profile));
                    }}
                    className="rounded-lg bg-[#ffebee] px-6 py-2.5 text-[14px] font-medium text-[#ff4d49] transition-colors hover:bg-[#ffcdd2]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={submittingEdit}
                    className="rounded-lg bg-[#c23513] px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#a62c10] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submittingEdit ? "Menyimpan..." : "Simpan Perubahan"}
                  </button>
                </div>
              </form>
            ) : null}

            {activeTab === "lembaga" && profile.role === "LEMBAGA" ? (
              <section className="rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-5 shadow-[0_4px_18px_rgba(38,43,67,0.08)] sm:p-8">
                <p className="mb-4 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">Data Lembaga</p>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <InfoField label="Nama Lembaga" value={lembagaProfile?.nama_lembaga || "-"} />
                  <InfoField label="NIK Lembaga" value={String(lembagaProfile?.nik_lembaga ?? "-")} />
                  <FileActionField label="Sertifikat" currentPath={getCurrentSertifikatPath(lembagaProfile)} fallbackLabel="Sertifikat NIK" onPreview={openFilePreview} />
                  <InfoField label="Tgl Akhir Masa Berlaku" value={formatDateWib(lembagaProfile?.masa_berlaku_sampai || lembagaProfile?.sertifikat_nik?.tanggal_berlaku_sampai)} />
                  <InfoField label="Alamat" value={lembagaProfile?.alamat || "-"} />
                  <InfoField label="Provinsi" value={displayDiyRegionValue("provinsi", lembagaProfile?.provinsi) || "-"} />
                  <InfoField label="Kota/Kabupaten" value={displayDiyRegionValue("kabupaten_kota", lembagaProfile?.kabupaten_kota) || "-"} />
                  <InfoField label="Kecamatan" value={displayDiyRegionValue("kecamatan", lembagaProfile?.kecamatan) || "-"} />
                  <InfoField label="Desa/Kelurahan" value={displayDiyRegionValue("kelurahan_desa", lembagaProfile?.kelurahan_desa) || "-"} />
                  <InfoField label="Kode Pos" value={lembagaProfile?.kode_pos || "-"} />
                </div>
              </section>
            ) : null}

            {activeTab === "kepala" && profile.role === "LEMBAGA" ? (
              <form onSubmit={handleKepalaSubmit} className="rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-5 shadow-[0_4px_18px_rgba(38,43,67,0.08)] sm:p-8">
                <p className="mb-4 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">Data Kepala Lembaga</p>
                <div className="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <TextField label="Nama Depan" value={kepalaForm.namaDepan} onChange={(value) => setKepalaForm((prev) => ({ ...prev, namaDepan: value }))} />
                  <TextField label="Nama Belakang" value={kepalaForm.namaBelakang} onChange={(value) => setKepalaForm((prev) => ({ ...prev, namaBelakang: value }))} />
                  <TextField label="NIK Kepala" value={kepalaForm.nikKepala} onChange={(value) => setKepalaForm((prev) => ({ ...prev, nikKepala: value }))} />
                  <FileActionField label="KTP" currentPath={getKepalaKtpPath(lembagaProfile)} fallbackLabel="KTP Kepala Lembaga" fileName={ktpFile?.name ?? ""} onPreview={openFilePreview} onChange={handleKtpChange} />
                </div>

                {kepalaError && <p className="text-[12px] text-[#c23513]">{kepalaError}</p>}

                <div className="flex flex-col-reverse gap-3 pt-4 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setKepalaError(null);
                      setKepalaForm(toKepalaForm(lembagaProfile));
                      setKtpFile(null);
                    }}
                    className="rounded-lg bg-[#ffebee] px-6 py-2.5 text-[14px] font-medium text-[#ff4d49] transition-colors hover:bg-[#ffcdd2]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={submittingKepala}
                    className="rounded-lg bg-[#c23513] px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#a62c10] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submittingKepala ? "Menyimpan..." : "Simpan Data Kepala"}
                  </button>
                </div>
              </form>
            ) : null}

            {activeTab === "keamanan" && profile.role !== "LEMBAGA" ? (
              <form onSubmit={handlePasswordSubmit} className="rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-5 shadow-[0_4px_18px_rgba(38,43,67,0.08)] sm:p-8">
                <h3 className="mb-2 text-[16px] font-semibold text-[rgba(38,43,67,0.9)]">Reset Password</h3>
                <p className="mb-6 text-[14px] leading-6 text-[rgba(38,43,67,0.65)]">
                  Masukkan password lama dan password baru untuk memperbarui keamanan akun.
                </p>
                <div className="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <TextField
                    label="Password Lama"
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={(value) => setPasswordForm((prev) => ({ ...prev, currentPassword: value }))}
                  />
                  <TextField
                    label="Password Baru"
                    type="password"
                    value={passwordForm.password}
                    onChange={(value) => setPasswordForm((prev) => ({ ...prev, password: value }))}
                  />
                  <TextField
                    label="Konfirmasi Password Baru"
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(value) => setPasswordForm((prev) => ({ ...prev, confirmPassword: value }))}
                  />
                </div>

                {passwordError && <p className="text-[12px] text-[#c23513]">{passwordError}</p>}

                <div className="flex flex-col-reverse gap-3 pt-4 sm:flex-row sm:justify-start">
                  <button
                    type="submit"
                    disabled={submittingPassword}
                    className="rounded-lg bg-[#c23513] px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#a62c10] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submittingPassword ? "Menyimpan..." : "Simpan Password"}
                  </button>
                </div>
              </form>
            ) : null}
          </>
        ) : null}
      </div>
      <FilePreviewModal preview={filePreview} onClose={closeFilePreview} />
    </div>
  );
}
