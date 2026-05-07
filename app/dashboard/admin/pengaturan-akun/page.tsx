"use client";

import Image from "next/image";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { adminAkunApi } from "@/app/lib/api";
import { useToast } from "@/app/lib/toast-context";
import type {
  AdminAccount,
  CreateAdminAccountDto,
  ResetAdminPasswordDto,
  UpdateAdminAccountDto,
} from "@/app/lib/types";

type UiAdminAccount = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  profileImage?: string;
};

type NewAccountForm = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  password: string;
  confirmPassword: string;
};

type ResetPasswordForm = {
  newPassword: string;
  confirmNewPassword: string;
};

const EMPTY_FORM: NewAccountForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  password: "",
  confirmPassword: "",
};

const EMPTY_RESET_FORM: ResetPasswordForm = {
  newPassword: "",
  confirmNewPassword: "",
};

function getInitials(firstName: string, lastName: string) {
  const first = firstName.trim().charAt(0);
  const last = lastName.trim().charAt(0);
  const pair = `${first}${last}`.trim();
  return pair ? pair.toUpperCase() : "AD";
}

function toUiAdminAccount(account: AdminAccount): UiAdminAccount {
  return {
    id: account.user_id,
    firstName: account.first_name?.trim() || "-",
    lastName: account.last_name?.trim() || "",
    email: account.email,
    phone: account.no_telp?.trim() || "-",
    address: account.address?.trim() || "",
    profileImage: "",
  };
}

function getApiErrorMessage(error: unknown, fallback: string) {
  const apiErr = error as { message?: string | string[] };
  if (Array.isArray(apiErr?.message)) {
    return apiErr.message.join(". ");
  }
  if (typeof apiErr?.message === "string" && apiErr.message.trim()) {
    return apiErr.message;
  }
  return fallback;
}

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19Z" stroke="rgba(38,43,67,0.4)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M21 21L16.65 16.65" stroke="rgba(38,43,67,0.4)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M15.7279 9.57629L14.3137 8.16207L5 17.4758V18.89H6.41421L15.7279 9.57629ZM17.1421 8.16207L18.5563 6.74786L17.1421 5.33365L15.7279 6.74786L17.1421 8.16207ZM7.24264 20.89H3V16.6474L16.435 3.21233C16.8256 2.8218 17.4587 2.8218 17.8492 3.21233L20.6777 6.04075C21.0682 6.43128 21.0682 7.06444 20.6777 7.45497L7.24264 20.89Z" fill="currentColor"/>
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M17 6H22V8H20V21C20 21.5523 19.5523 22 19 22H5C4.44772 22 4 21.5523 4 21V8H2V6H7V3C7 2.44772 7.44772 2 8 2H16C16.5523 2 17 2.44772 17 3V6ZM18 8H6V20H18V8ZM9 11H11V17H9V11ZM13 11H15V17H13V11ZM9 4V6H15V4H9Z" fill="currentColor"/>
    </svg>
  );
}

function CameraIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M23 19C23 19.5304 22.7893 20.0391 22.4142 20.4142C22.0391 20.7893 21.5304 21 21 21H3C2.46957 21 1.96086 20.7893 1.58579 20.4142C1.21071 20.0391 1 19.5304 1 19V8C1 7.46957 1.21071 6.96086 1.58579 6.58579C1.96086 6.21071 2.46957 6 3 6H7L9 3H15L17 6H21C21.5304 6 22.0391 6.21071 22.4142 6.58579C22.7893 6.96086 23 7.46957 23 8V19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M12 17C14.2091 17 16 15.2091 16 13C16 10.7909 14.2091 9 12 9C9.79086 9 8 10.7909 8 13C8 15.2091 9.79086 17 12 17Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function UserProfileIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="11" width="18" height="11" rx="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M7 11V7C7 5.67392 7.52678 4.40215 8.46447 3.46447C9.40215 2.52678 10.6739 2 12 2C13.3261 2 14.5979 2.52678 15.5355 3.46447C16.4732 4.40215 17 5.67392 17 7V11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export default function PengaturanAkunPage() {
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [accounts, setAccounts] = useState<UiAdminAccount[]>([]);
  const [activeTab, setActiveTab] = useState<"informasi" | "keamanan">("informasi");
  const [selectedId, setSelectedId] = useState("");
  const [showDetailView, setShowDetailView] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [createForm, setCreateForm] = useState<NewAccountForm>(EMPTY_FORM);
  const [editForm, setEditForm] = useState<NewAccountForm>(EMPTY_FORM);
  const [resetForm, setResetForm] = useState<ResetPasswordForm>(EMPTY_RESET_FORM);

  const [error, setError] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [submittingCreate, setSubmittingCreate] = useState(false);
  const [submittingEdit, setSubmittingEdit] = useState(false);
  const [submittingDelete, setSubmittingDelete] = useState(false);
  const [submittingReset, setSubmittingReset] = useState(false);

  const selectedAccount = useMemo(
    () => accounts.find((account) => account.id === selectedId) ?? null,
    [accounts, selectedId],
  );

  const resetCreateForm = () => {
    setCreateForm(EMPTY_FORM);
    setError(null);
  };

  const resetEditForm = () => {
    setEditForm(EMPTY_FORM);
    setEditError(null);
  };

  const resetPasswordForm = () => {
    setResetForm(EMPTY_RESET_FORM);
    setResetError(null);
  };

  const loadAdmins = async () => {
    setLoading(true);
    try {
      const data = await adminAkunApi.getAllAdmins();
      const mapped = data.map(toUiAdminAccount);
      setAccounts(mapped);
      setSelectedId((prev) => {
        if (prev && mapped.some((item) => item.id === prev)) {
          return prev;
        }
        return mapped[0]?.id ?? "";
      });
    } catch (err) {
      showToast(getApiErrorMessage(err, "Gagal memuat daftar akun admin."), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAdmins();
  }, []);

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!createForm.firstName || !createForm.lastName || !createForm.email || !createForm.phone || !createForm.password) {
      setError("Nama, email, nomor HP, dan password wajib diisi.");
      return;
    }

    if (createForm.password !== createForm.confirmPassword) {
      setError("Password dan konfirmasi password harus sama.");
      return;
    }

    const payload: CreateAdminAccountDto = {
      first_name: createForm.firstName.trim(),
      last_name: createForm.lastName.trim(),
      email: createForm.email.trim().toLowerCase(),
      no_telp: createForm.phone.trim(),
      address: createForm.address.trim() || undefined,
      password: createForm.password,
      confirm_password: createForm.confirmPassword,
    };

    setSubmittingCreate(true);
    try {
      const created = await adminAkunApi.createAdmin(payload);
      const newAccount = toUiAdminAccount(created);
      setAccounts((prev) => [newAccount, ...prev]);
      setSelectedId(newAccount.id);
      setShowCreateModal(false);
      resetCreateForm();
      showToast("Akun admin baru berhasil dibuat.", "success");
    } catch (err) {
      setError(getApiErrorMessage(err, "Gagal membuat akun admin."));
    } finally {
      setSubmittingCreate(false);
    }
  };

  const openDetailView = (account: UiAdminAccount) => {
    setSelectedId(account.id);
    setEditForm({
      firstName: account.firstName === "-" ? "" : account.firstName,
      lastName: account.lastName,
      email: account.email,
      phone: account.phone === "-" ? "" : account.phone,
      address: account.address,
      password: "",
      confirmPassword: "",
    });
    setEditError(null);
    resetPasswordForm();
    setActiveTab("informasi");
    setShowDetailView(true);
  };

  const handleEdit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedAccount) return;

    setEditError(null);

    if (!editForm.firstName || !editForm.lastName || !editForm.email || !editForm.phone) {
      setEditError("Nama, email, dan nomor HP wajib diisi.");
      return;
    }

    const payload: UpdateAdminAccountDto = {
      first_name: editForm.firstName.trim(),
      last_name: editForm.lastName.trim(),
      email: editForm.email.trim().toLowerCase(),
      no_telp: editForm.phone.trim(),
      address: editForm.address.trim() || undefined,
    };

    setSubmittingEdit(true);
    try {
      const updated = await adminAkunApi.updateAdmin(selectedAccount.id, payload);
      const nextAccount = toUiAdminAccount(updated);
      setAccounts((prev) => prev.map((item) => (item.id === selectedAccount.id ? nextAccount : item)));
      showToast("Informasi akun berhasil diperbarui.", "success");
    } catch (err) {
      setEditError(getApiErrorMessage(err, "Gagal memperbarui akun admin."));
    } finally {
      setSubmittingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedAccount) return;

    setSubmittingDelete(true);
    try {
      await adminAkunApi.deleteAdmin(selectedAccount.id);
      setAccounts((prev) => {
        const next = prev.filter((account) => account.id !== selectedAccount.id);
        setSelectedId(next[0]?.id ?? "");
        return next;
      });
      setShowDetailView(false);
      setShowDeleteModal(false);
      showToast("Akun admin berhasil dihapus.", "success");
    } catch (err) {
      showToast(getApiErrorMessage(err, "Gagal menghapus akun admin."), "error");
    } finally {
      setSubmittingDelete(false);
    }
  };

  const handleResetPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedAccount) return;

    setResetError(null);

    if (!resetForm.newPassword || !resetForm.confirmNewPassword) {
      setResetError("Password baru dan konfirmasi password wajib diisi.");
      return;
    }

    if (resetForm.newPassword.length < 8) {
      setResetError("Password baru minimal 8 karakter.");
      return;
    }

    if (resetForm.newPassword !== resetForm.confirmNewPassword) {
      setResetError("Password baru dan konfirmasi password harus sama.");
      return;
    }

    const payload: ResetAdminPasswordDto = {
      new_password: resetForm.newPassword,
      confirm_new_password: resetForm.confirmNewPassword,
    };

    setSubmittingReset(true);
    try {
      await adminAkunApi.resetPassword(selectedAccount.id, payload);
      setShowResetModal(false);
      resetPasswordForm();
      showToast("Password admin berhasil direset.", "success");
    } catch (err) {
      setResetError(getApiErrorMessage(err, "Gagal mereset password admin."));
    } finally {
      setSubmittingReset(false);
    }
  };

  const filteredAccounts = accounts.filter(account => {
    const fullName = `${account.firstName} ${account.lastName}`.toLowerCase();
    return fullName.includes(searchQuery.toLowerCase());
  });

  return (
    <section className="h-full overflow-y-auto px-4 py-6 sm:px-6">
      <div className="mx-auto w-full max-w-237.5 pb-10 pt-6 lg:pt-7">
        {!showDetailView && (
          <>
            <div className="flex flex-col gap-4 mb-8">
              <h1 className="text-[28px] font-bold leading-10.5 text-[rgba(38,43,67,0.9)]">
                Manajemen Pengguna
              </h1>
              <p className="text-[13px] leading-5 text-[rgba(38,43,67,0.9)]">
                Pantau perkembangan pengajuan fasilitasi pentas dan sarana prasarana yang telah diajukan.
              </p>
            </div>

            <div className="rounded-[10px] bg-white shadow-[0_4px_14px_0_rgba(38,43,67,0.16)] overflow-hidden">
              <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex h-12 w-full items-center gap-2.5 rounded-lg border-2 border-[#c23513] px-4 sm:max-w-[400px]">
                  <SearchIcon />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari bedasarkan nama"
                    className="flex-1 bg-transparent text-[15px] leading-6 text-[rgba(38,43,67,0.9)] outline-none placeholder:text-[rgba(38,43,67,0.4)]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resetCreateForm();
                    setShowCreateModal(true);
                  }}
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#c23513] px-6 py-2.5 text-[15px] font-medium text-white transition-colors hover:bg-[#a62c10]"
                >
                  + Tambahkan Admin
                </button>
              </div>

              <div className="overflow-x-auto">
                <div className="min-w-150">
                  <div className="flex h-16 border-b border-[rgba(38,43,67,0.12)] bg-[#f5f5f7]">
                    <div className="flex items-center p-5 flex-1 min-w-0">
                      <p className="flex-1 text-[13px] font-medium uppercase leading-6 tracking-[0.2px] text-[rgba(38,43,67,0.9)]">USERNAME</p>
                      <div className="h-3.5 w-0.5 bg-[rgba(38,43,67,0.12)]" />
                    </div>
                    <div className="flex items-center p-5 w-[180px]">
                      <p className="flex-1 text-center text-[13px] font-medium uppercase leading-6 tracking-[0.2px] text-[rgba(38,43,67,0.9)]">ACTION</p>
                    </div>
                  </div>

                  {loading && (
                    <div className="px-5 py-6 text-center text-[15px] text-[rgba(38,43,67,0.7)]">
                      Memuat daftar akun...
                    </div>
                  )}

                  {!loading && filteredAccounts.length === 0 && (
                    <div className="px-5 py-6 text-center text-[15px] text-[rgba(38,43,67,0.7)]">
                      Belum ada akun admin.
                    </div>
                  )}

                  {!loading && filteredAccounts.map((account, index) => {
                    return (
                      <div
                        key={account.id}
                        className={`flex items-center h-[72px] ${index < filteredAccounts.length - 1 ? 'border-b border-[rgba(38,43,67,0.12)]' : ''}`}
                      >
                        <div className="flex items-center px-5 flex-1 min-w-0 gap-4">
                          <button
                            type="button"
                            onClick={() => openDetailView(account)}
                            className="flex items-center gap-4 text-left w-full"
                          >
                            {account.profileImage ? (
                              <Image
                                src={account.profileImage}
                                alt={`Foto profil ${account.firstName} ${account.lastName}`}
                                width={44}
                                height={44}
                                className="size-11 shrink-0 rounded-full object-cover"
                              />
                            ) : (
                              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[rgba(194,53,19,0.16)] text-[16px] font-semibold text-[#c23513]">
                                {getInitials(account.firstName, account.lastName)}
                              </span>
                            )}
                            <div className="flex flex-col min-w-0">
                              <p className="truncate text-[16px] font-medium leading-[22px] text-[rgba(38,43,67,0.9)]">
                                {account.firstName} {account.lastName}
                              </p>
                              <p className="truncate text-[14px] leading-5 text-[rgba(38,43,67,0.5)]">
                                {account.email}
                              </p>
                            </div>
                          </button>
                        </div>
                        <div className="w-[180px] px-5 flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => openDetailView(account)}
                            className="flex items-center justify-center gap-1.5 rounded-md bg-[#fdb528] px-3 py-1.5 text-white transition-colors hover:bg-[#e09b1a]"
                          >
                            <PencilIcon />
                            <span className="text-[13px] font-medium">Detail</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedId(account.id);
                              setShowDeleteModal(true);
                            }}
                            className="flex items-center justify-center rounded-md bg-[#ff4d49] p-1.5 text-white transition-colors hover:bg-[#d93c39]"
                          >
                            <DeleteIcon />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        )}

        {showDetailView && selectedAccount && (
          <div className="flex flex-col gap-6">
            <div className="flex justify-start">
              <button
                type="button"
                onClick={() => setShowDetailView(false)}
                className="rounded-md border border-[rgba(38,43,67,0.16)] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#596077] transition hover:bg-[#f4f5f8]"
              >
                Kembali ke daftar
              </button>
            </div>

            {/* Header Profile Card */}
            <section className="rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-5 shadow-[0_4px_18px_rgba(38,43,67,0.08)]">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-6">
                  {selectedAccount.profileImage ? (
                    <Image
                      src={selectedAccount.profileImage}
                      alt={`Foto profil ${selectedAccount.firstName} ${selectedAccount.lastName}`}
                      width={100}
                      height={100}
                      className="size-24 shrink-0 rounded-2xl object-cover bg-[rgba(194,53,19,0.08)]"
                    />
                  ) : (
                    <span className="flex size-24 shrink-0 items-center justify-center rounded-2xl bg-[rgba(194,53,19,0.12)] text-[32px] font-bold text-[#c23513]">
                      {getInitials(selectedAccount.firstName, selectedAccount.lastName)}
                    </span>
                  )}
                  
                  <div className="flex flex-col gap-2">
                    <h2 className="text-[26px] font-semibold leading-8 text-[rgba(38,43,67,0.9)]">
                      {selectedAccount.firstName} {selectedAccount.lastName}
                    </h2>
                    <div className="flex items-center gap-6 text-[15px] text-[rgba(38,43,67,0.7)]">
                      <p>
                        <span className="font-medium text-[rgba(38,43,67,0.9)]">Email:</span> {selectedAccount.email}
                      </p>
                      <p>
                        <span className="font-medium text-[rgba(38,43,67,0.9)]">Nomor Hp:</span> {selectedAccount.phone}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="flex items-center gap-2 rounded-lg bg-[#f1e4de] px-4 py-2.5 text-[14px] font-medium text-[#c23513] transition hover:bg-[#e9d2c8]"
                >
                  <CameraIcon /> Upload New Photo
                </button>
              </div>
            </section>

            {/* Tabs */}
            <div className="flex gap-4">
              <button
                onClick={() => setActiveTab("informasi")}
                className={`flex items-center gap-2 rounded-lg border px-5 py-2.5 text-[15px] font-medium transition-colors ${
                  activeTab === "informasi"
                    ? "border-[#c23513] bg-[#c23513] text-white"
                    : "border-[#c23513] bg-white text-[#c23513] hover:bg-[rgba(194,53,19,0.04)]"
                }`}
              >
                <UserProfileIcon /> Informasi Akun
              </button>
              <button
                onClick={() => setActiveTab("keamanan")}
                className={`flex items-center gap-2 rounded-lg border px-5 py-2.5 text-[15px] font-medium transition-colors ${
                  activeTab === "keamanan"
                    ? "border-[#c23513] bg-[#c23513] text-white"
                    : "border-[#c23513] bg-white text-[#c23513] hover:bg-[rgba(194,53,19,0.04)]"
                }`}
              >
                <LockIcon /> Keamanan Akun
              </button>
            </div>

            {/* Tab Content */}
            {activeTab === "informasi" && (
              <section className="rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-6 shadow-[0_4px_18px_rgba(38,43,67,0.08)]">
                <form onSubmit={handleEdit} className="flex flex-col gap-6">
                  <p className="text-[14px] font-medium text-[rgba(38,43,67,0.4)]">Data Admin</p>
                  
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div className="relative">
                      <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
                        Nama Depan
                      </label>
                      <input
                        type="text"
                        value={editForm.firstName}
                        onChange={(e) => setEditForm(prev => ({ ...prev, firstName: e.target.value }))}
                        className="h-[52px] w-full rounded-lg border border-[rgba(38,43,67,0.16)] bg-transparent px-4 text-[15px] text-[rgba(38,43,67,0.9)] outline-none focus:border-[#c23513]"
                      />
                    </div>
                    <div className="relative">
                      <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
                        Nama Belakang
                      </label>
                      <input
                        type="text"
                        value={editForm.lastName}
                        onChange={(e) => setEditForm(prev => ({ ...prev, lastName: e.target.value }))}
                        className="h-[52px] w-full rounded-lg border border-[rgba(38,43,67,0.16)] bg-transparent px-4 text-[15px] text-[rgba(38,43,67,0.9)] outline-none focus:border-[#c23513]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div className="relative">
                      <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
                        Email
                      </label>
                      <input
                        type="email"
                        value={editForm.email}
                        onChange={(e) => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                        className="h-[52px] w-full rounded-lg border border-[rgba(38,43,67,0.16)] bg-transparent px-4 text-[15px] text-[rgba(38,43,67,0.9)] outline-none focus:border-[#c23513]"
                      />
                    </div>
                    <div className="relative">
                      <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
                        Nomor Hp.
                      </label>
                      <input
                        type="text"
                        value={editForm.phone}
                        onChange={(e) => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                        className="h-[52px] w-full rounded-lg border border-[rgba(38,43,67,0.16)] bg-transparent px-4 text-[15px] text-[rgba(38,43,67,0.9)] outline-none focus:border-[#c23513]"
                      />
                    </div>
                  </div>

                  <div className="relative">
                    <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
                      Alamat
                    </label>
                    <input
                      type="text"
                      value={editForm.address}
                      onChange={(e) => setEditForm(prev => ({ ...prev, address: e.target.value }))}
                      className="h-[52px] w-full rounded-lg border border-[rgba(38,43,67,0.16)] bg-transparent px-4 text-[15px] text-[rgba(38,43,67,0.9)] outline-none focus:border-[#c23513]"
                    />
                  </div>

                  {editError && <p className="text-[13px] text-[#c23513]">{editError}</p>}

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={submittingEdit}
                      className="rounded-lg bg-[#c23513] px-6 py-2.5 text-[15px] font-medium text-white transition-colors hover:bg-[#a62c10] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submittingEdit ? "Menyimpan..." : "Edit Informasi Akun"}
                    </button>
                  </div>
                </form>
              </section>
            )}

            {activeTab === "keamanan" && (
              <div className="flex flex-col gap-4">
                <section className="rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-6 shadow-[0_4px_18px_rgba(38,43,67,0.08)]">
                  <form onSubmit={handleResetPassword} className="flex flex-col gap-6">
                    <h3 className="text-[16px] font-semibold text-[rgba(38,43,67,0.9)]">Change Password</h3>
                    
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div className="relative">
                        <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
                          New Password
                        </label>
                        <input
                          type="password"
                          placeholder="••••••••••••"
                          value={resetForm.newPassword}
                          onChange={(e) => setResetForm(prev => ({ ...prev, newPassword: e.target.value }))}
                          className="h-[52px] w-full rounded-lg border border-[rgba(38,43,67,0.16)] bg-transparent px-4 text-[15px] text-[rgba(38,43,67,0.9)] outline-none focus:border-[#c23513]"
                        />
                      </div>
                      
                      <div className="relative">
                        <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
                          Confirm New Password
                        </label>
                        <input
                          type="password"
                          placeholder="••••••••••••"
                          value={resetForm.confirmNewPassword}
                          onChange={(e) => setResetForm(prev => ({ ...prev, confirmNewPassword: e.target.value }))}
                          className="h-[52px] w-full rounded-lg border border-[rgba(38,43,67,0.16)] bg-transparent px-4 text-[15px] text-[rgba(38,43,67,0.9)] outline-none focus:border-[#c23513]"
                        />
                      </div>
                    </div>

                    <div className="text-[14px] text-[#6d788d]">
                      <p className="mb-3 font-medium">Password Requirements:</p>
                      <ul className="flex flex-col gap-2 pl-1">
                        <li className="flex items-center gap-2.5">
                          <span className="size-[5px] rounded-full bg-[#6d788d]"></span>
                          Minimum 8 characters long - the more, the better
                        </li>
                        <li className="flex items-center gap-2.5">
                          <span className="size-[5px] rounded-full bg-[#6d788d]"></span>
                          At least one lowercase character
                        </li>
                        <li className="flex items-center gap-2.5">
                          <span className="size-[5px] rounded-full bg-[#6d788d]"></span>
                          At least one number, symbol, or whitespace character
                        </li>
                      </ul>
                    </div>

                    {resetError && <p className="text-[13px] text-[#c23513]">{resetError}</p>}

                    <div className="flex justify-start gap-3 pt-2">
                      <button
                        type="submit"
                        disabled={submittingReset}
                        className="rounded-lg bg-[#c23513] px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#a62c10] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {submittingReset ? "Saving..." : "Save Changes"}
                      </button>
                      <button
                        type="button"
                        onClick={resetPasswordForm}
                        className="rounded-lg border border-[rgba(38,43,67,0.2)] bg-white px-6 py-2.5 text-[14px] font-medium text-[rgba(38,43,67,0.7)] transition-colors hover:bg-[rgba(38,43,67,0.04)]"
                      >
                        Reset
                      </button>
                    </div>
                  </form>
                </section>

                <section className="rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-6 shadow-[0_4px_18px_rgba(38,43,67,0.08)]">
                  <h3 className="mb-6 text-[16px] font-semibold text-[rgba(38,43,67,0.9)]">Delete Account</h3>
                  <button
                    type="button"
                    onClick={() => setShowDeleteModal(true)}
                    className="rounded-lg bg-[#ff4d49] px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#d93c39]"
                  >
                    Hapus Akun
                  </button>
                </section>
              </div>
            )}
          </div>
        )}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[rgba(17,24,39,0.45)] px-4">
          <div className="w-full max-w-107.5 rounded-xl bg-white p-5 shadow-2xl">
            <h2 className="text-[24px] font-semibold text-[#262b43]">Registrasi Akun Admin</h2>
            <p className="mt-1 text-[13px] text-[#6d788d]">Buat akun untuk admin pengajuan</p>

            <form className="mt-4 space-y-3" onSubmit={handleCreate}>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={createForm.firstName}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, firstName: event.target.value }))}
                  placeholder="Nama depan"
                  className="rounded-md border border-[rgba(38,43,67,0.14)] px-3 py-2 text-[13px] outline-none focus:border-[#c23513]"
                />
                <input
                  type="text"
                  value={createForm.lastName}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, lastName: event.target.value }))}
                  placeholder="Nama belakang"
                  className="rounded-md border border-[rgba(38,43,67,0.14)] px-3 py-2 text-[13px] outline-none focus:border-[#c23513]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="email"
                  value={createForm.email}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, email: event.target.value }))}
                  placeholder="Email"
                  className="rounded-md border border-[rgba(38,43,67,0.14)] px-3 py-2 text-[13px] outline-none focus:border-[#c23513]"
                />
                <input
                  type="text"
                  value={createForm.phone}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, phone: event.target.value }))}
                  placeholder="Nomor Hp"
                  className="rounded-md border border-[rgba(38,43,67,0.14)] px-3 py-2 text-[13px] outline-none focus:border-[#c23513]"
                />
              </div>

              <input
                type="text"
                value={createForm.address}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, address: event.target.value }))}
                placeholder="Alamat"
                className="w-full rounded-md border border-[rgba(38,43,67,0.14)] px-3 py-2 text-[13px] outline-none focus:border-[#c23513]"
              />

              <input
                type="password"
                value={createForm.password}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, password: event.target.value }))}
                placeholder="Password"
                className="w-full rounded-md border border-[rgba(38,43,67,0.14)] px-3 py-2 text-[13px] outline-none focus:border-[#c23513]"
              />

              <input
                type="password"
                value={createForm.confirmPassword}
                onChange={(event) => setCreateForm((prev) => ({ ...prev, confirmPassword: event.target.value }))}
                placeholder="Konfirmasi password"
                className="w-full rounded-md border border-[rgba(38,43,67,0.14)] px-3 py-2 text-[13px] outline-none focus:border-[#c23513]"
              />

              {error && <p className="text-[12px] text-[#c23513]">{error}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    resetCreateForm();
                  }}
                  className="rounded-md border border-[#f39d8d] px-4 py-2 text-[12px] font-semibold text-[#c23513]"
                >
                  Kembali
                </button>
                <button
                  type="submit"
                  disabled={submittingCreate}
                  className="rounded-md bg-[#c23513] px-4 py-2 text-[12px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submittingCreate ? "Menyimpan..." : "Daftarkan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeleteModal && selectedAccount && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[rgba(17,24,39,0.45)] px-4">
          <div className="w-full max-w-105 rounded-xl bg-white p-5 shadow-2xl">
            <h2 className="text-[24px] font-semibold text-[#262b43]">Hapus Akun?</h2>
            <p className="mt-1 text-[13px] text-[#6d788d]">
              Akun {selectedAccount.firstName} {selectedAccount.lastName} akan dihapus secara permanen.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="rounded-md border border-[#f39d8d] px-4 py-2 text-[12px] font-semibold text-[#c23513]"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={submittingDelete}
                className="rounded-md bg-[#ef4444] px-4 py-2 text-[12px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submittingDelete ? "Menghapus..." : "Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
