"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { authApi, lembagaApi } from "@/app/lib/api";
import { useAuth } from "@/app/lib/auth-context";
import { useToast } from "@/app/lib/toast-context";
import { displayDiyRegionValue } from "@/app/lib/diy-wilayah";
import type { Lembaga, SafeUser, UpdateMyProfileDto } from "@/app/lib/types";

type ProfileForm = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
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

type ProfileView = SafeUser & {
  fallback_first_name?: string | null;
  fallback_last_name?: string | null;
};

type ProfileTab = "informasi" | "lembaga" | "keamanan";

const LOCKED_FIELD_MESSAGE = "Data ini dikunci. Hubungi Kantor Dinas Kebudayaan yogyakarta untuk melakukan perubahan.";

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

function withLembagaNameFallback(user: SafeUser, lembaga: Lembaga | null): ProfileView {
  const kepala = lembaga?.kepala_lembaga;
  return {
    ...user,
    fallback_first_name: kepala?.nama_depan ?? lembaga?.kepala_nama_depan ?? null,
    fallback_last_name: kepala?.nama_belakang ?? lembaga?.kepala_nama_belakang ?? null,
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
  onChange,
}: {
  label: string;
  value: string;
  type?: string;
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
        onChange={(event) => onChange(event.target.value)}
        className="h-[52px] w-full rounded-lg border border-[rgba(38,43,67,0.16)] bg-transparent px-4 text-[15px] text-[rgba(38,43,67,0.9)] outline-none transition-colors focus:border-[#c23513]"
      />
    </div>
  );
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div className="relative">
      <p className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
        {label}
      </p>
      <div className="flex min-h-[52px] items-center rounded-lg border border-[rgba(38,43,67,0.16)] bg-[rgba(38,43,67,0.03)] px-4 text-[15px] text-[rgba(38,43,67,0.9)]">
        <span className="min-w-0 break-words">{value || "-"}</span>
      </div>
    </div>
  );
}

function LockedInfoField({ label, value }: { label: string; value: string }) {
  const [showLockedTooltip, setShowLockedTooltip] = useState(false);
  const showTooltip = () => {
    setShowLockedTooltip(true);
    window.setTimeout(() => setShowLockedTooltip(false), 2600);
  };

  return (
    <div className="relative">
      <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
        {label}
      </label>
      <input
        type="text"
        value={value || "-"}
        readOnly
        aria-readonly="true"
        onClick={showTooltip}
        onFocus={showTooltip}
        className="h-[52px] w-full cursor-not-allowed rounded-lg border border-[rgba(38,43,67,0.16)] bg-[rgba(38,43,67,0.035)] px-4 text-[15px] text-[rgba(38,43,67,0.68)] outline-none focus:border-[#c23513]"
      />
      {showLockedTooltip ? (
        <div className="absolute left-3 top-full z-20 mt-2 max-w-[320px] rounded-lg bg-[#262b43] px-3 py-2 text-[12px] font-medium leading-5 text-white shadow-[0_10px_28px_rgba(38,43,67,0.22)]">
          {LOCKED_FIELD_MESSAGE}
        </div>
      ) : null}
    </div>
  );
}

export default function MyProfilePage() {
  const { showToast } = useToast();
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState<ProfileView | null>(null);
  const [lembagaProfile, setLembagaProfile] = useState<Lembaga | null>(null);
  const [editForm, setEditForm] = useState<ProfileForm>(EMPTY_FORM);
  const [passwordForm, setPasswordForm] = useState(EMPTY_PASSWORD_FORM);
  const [loading, setLoading] = useState(true);
  const [submittingEdit, setSubmittingEdit] = useState(false);
  const [submittingPassword, setSubmittingPassword] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ProfileTab>("informasi");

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
    } catch (err) {
      showToast(getApiErrorMessage(err, "Gagal memuat data profil."), "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const displayName = useMemo(() => {
    return getAccountDisplayName(profile, lembagaProfile, user?.email);
  }, [lembagaProfile, profile, user?.email]);

  const profileInitial = useMemo(() => displayName.trim().charAt(0).toUpperCase() || getProfileInitial(profile, user?.email), [displayName, profile, user?.email]);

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
                        <span className="font-medium text-[rgba(38,43,67,0.9)]">Role:</span> {roleLabel}
                      </p>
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
                <TabButton active={activeTab === "lembaga"} onClick={() => setActiveTab("lembaga")} icon={<BoxIcon />} label="Data Lembaga" />
              ) : null}
              <TabButton active={activeTab === "keamanan"} onClick={() => setActiveTab("keamanan")} icon={<LockIcon />} label="Keamanan Akun" />
            </div>

            {activeTab === "informasi" ? (
              <form onSubmit={handleEditSubmit} className="rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-5 shadow-[0_4px_18px_rgba(38,43,67,0.08)] sm:p-8">
                <p className="mb-4 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">Data Profil</p>
                <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <TextField label="Nama Depan" value={editForm.firstName} onChange={(value) => setEditForm((prev) => ({ ...prev, firstName: value }))} />
                  <TextField label="Nama Belakang" value={editForm.lastName} onChange={(value) => setEditForm((prev) => ({ ...prev, lastName: value }))} />
                  <TextField label="Email" type="email" value={editForm.email} onChange={(value) => setEditForm((prev) => ({ ...prev, email: value }))} />
                  <TextField label="Nomor HP" value={editForm.phone} onChange={(value) => setEditForm((prev) => ({ ...prev, phone: value }))} />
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
                  <LockedInfoField label="Nama Lembaga" value={lembagaProfile?.nama_lembaga || "-"} />
                  <LockedInfoField label="NIK Lembaga" value={String(lembagaProfile?.nik_lembaga ?? "-")} />
                  <LockedInfoField label="Jenis Lembaga" value={lembagaProfile?.jenis_kesenian || "-"} />
                  <LockedInfoField label="Tanggal Berlaku" value={lembagaProfile?.masa_berlaku_sampai || lembagaProfile?.sertifikat_nik?.tanggal_berlaku_sampai || "-"} />
                  <LockedInfoField label="Alamat Lembaga" value={lembagaProfile?.alamat || "-"} />
                  <LockedInfoField label="Provinsi" value={displayDiyRegionValue("provinsi", lembagaProfile?.provinsi) || "-"} />
                  <LockedInfoField label="Kota/Kabupaten" value={displayDiyRegionValue("kabupaten_kota", lembagaProfile?.kabupaten_kota) || "-"} />
                  <LockedInfoField label="Kecamatan" value={displayDiyRegionValue("kecamatan", lembagaProfile?.kecamatan) || "-"} />
                  <LockedInfoField label="Desa/Kelurahan" value={displayDiyRegionValue("kelurahan_desa", lembagaProfile?.kelurahan_desa) || "-"} />
                  <LockedInfoField label="Kode Pos" value={lembagaProfile?.kode_pos || "-"} />
                </div>

                <p className="mb-4 mt-8 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">Data Akun</p>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <LockedInfoField label="Nomor Rekening" value={lembagaProfile?.nomor_rekening || "-"} />
                  <LockedInfoField label="Nama Pemegang Rekening" value={lembagaProfile?.nama_pemegang_rekening || "-"} />
                  <LockedInfoField label="Nama Bank" value={lembagaProfile?.nama_bank || "-"} />
                </div>
              </section>
            ) : null}

            {activeTab === "keamanan" ? (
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
                  <button
                    type="button"
                    onClick={() => {
                      setPasswordError(null);
                      setPasswordForm(EMPTY_PASSWORD_FORM);
                    }}
                    className="rounded-lg border border-[rgba(38,43,67,0.2)] bg-white px-6 py-2.5 text-[14px] font-medium text-[rgba(38,43,67,0.7)] transition-colors hover:bg-[rgba(38,43,67,0.04)]"
                  >
                    Reset
                  </button>
                </div>
              </form>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}
