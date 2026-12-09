import type {
  AuthTokens,
  LoginDto,
  RegisterDto,
  ForgotPasswordDto,
  ForgotPasswordNikDto,
  VerifyEmailDto,
  ResetPasswordDto,
  UpdateMyProfileDto,
  ChangeMyPasswordDto,
  UpdateKepalaLembagaDto,
  SafeUser,
  JenisFasilitasi,
  PaketFasilitasi,
  JenisLembagaMaster,
  AdminJenisFasilitasi,
  Lembaga,
  UpdateLembagaDto,
  UploadSertifikatDto,
  Pengajuan,
  CreatePengajuanPentasDto,
  CreatePengajuanHibahDto,
  UpdatePengajuanPentasDto,
  UpdatePengajuanHibahDto,
  Notifikasi,
  FilterPengajuanDto,
  SetujuiPemeriksaanDto,
  TolakPemeriksaanDto,
  SetSurveyDto,
  TolakLaporanDto,
  UpdateTimelineStatusDto,
  LaporanKegiatan,
  SurveyLapangan,
  SuratPersetujuan,
  PencairanDana,
  PengirimanSarana,
  AdminDashboardSummary,
  AdminPaketStatistikSummary,
  AdminAccount,
  CreateAdminAccountDto,
  UpdateAdminAccountDto,
  ResetAdminPasswordDto,
  AdminLembaga,
  UpdateAdminLembagaInformasiDto,
  ResetLembagaPasswordDto,
  RegionItem,
} from "./types";
import { getApiBaseCandidates } from "./api-config";
import { displayDiyRegionValue } from "./diy-wilayah";

// ─── Base URL ────────────────────────────────────────────────────────────────

const API_BASE_CANDIDATES = getApiBaseCandidates();
const AUTH_USE_API = process.env.NEXT_PUBLIC_AUTH_USE_API ?? "true";
const LOCAL_AUTH_USER_KEY = "local_auth_user";

const FETCH_TIMEOUT_MS = 10000;

async function fetchWithApiFallback(
  endpoint: string,
  options: RequestInit,
): Promise<Response> {
  let lastError: unknown = null;

  for (let index = 0; index < API_BASE_CANDIDATES.length; index += 1) {
    const base = API_BASE_CANDIDATES[index];

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      const response = await fetch(`${base}${endpoint}`, { ...options, signal: controller.signal });
      clearTimeout(timeoutId);

      const shouldTryNext =
        index < API_BASE_CANDIDATES.length - 1 &&
        [404, 502, 503, 504].includes(response.status);

      if (!shouldTryNext) {
        return response;
      }
    } catch (error) {
      lastError = error;

      if (index === API_BASE_CANDIDATES.length - 1) {
        throw error;
      }
    }
  }

  throw lastError ?? new Error("Tidak bisa menghubungi backend API.");
}

export function isApiAuthEnabled(): boolean {
  return AUTH_USE_API.toLowerCase() !== "false";
}

// ─── Token helpers (localStorage) ────────────────────────────────────────────

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("access_token");
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("refresh_token");
}

export function setTokens(access: string, refresh: string) {
  localStorage.setItem("access_token", access);
  localStorage.setItem("refresh_token", refresh);
}

export function clearTokens() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
}

export function getLocalAuthUser(): SafeUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(LOCAL_AUTH_USER_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as SafeUser;
  } catch {
    localStorage.removeItem(LOCAL_AUTH_USER_KEY);
    return null;
  }
}

export function setLocalAuthUser(user: SafeUser) {
  localStorage.setItem(LOCAL_AUTH_USER_KEY, JSON.stringify(user));
}

export function clearLocalAuthUser() {
  localStorage.removeItem(LOCAL_AUTH_USER_KEY);
}

// ─── Fetch wrapper ───────────────────────────────────────────────────────────

type ApiFetchOptions = RequestInit & {
  skipAuthRefresh?: boolean;
};

type ApiErrorPayload = {
  statusCode?: number;
  message?: string | string[];
};

function createApiError(fallbackMessage: string, payload?: ApiErrorPayload): Error & ApiErrorPayload {
  const normalizedMessage =
    Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
  const error = new Error(normalizedMessage || fallbackMessage) as Error & ApiErrorPayload;
  if (typeof payload?.statusCode === "number") {
    error.statusCode = payload.statusCode;
  }
  if (payload?.message !== undefined) {
    error.message = Array.isArray(payload.message) ? payload.message.join(", ") : payload.message;
  }
  return error;
}

async function apiFetch<T>(
  endpoint: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { skipAuthRefresh, ...fetchOptions } = options;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(fetchOptions.headers as Record<string, string>),
  };

  const token = getAccessToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetchWithApiFallback(endpoint, {
    ...fetchOptions,
    headers,
    credentials: "include",
  });

  // Jika 401 & ada refresh token → coba refresh sekali
  if (res.status === 401 && !skipAuthRefresh) {
    const refreshed = await tryRefreshToken();
    if (refreshed) {
      const nextToken = getAccessToken();
      if (nextToken) {
        headers["Authorization"] = `Bearer ${nextToken}`;
      } else {
        delete headers["Authorization"];
      }
      const retryRes = await fetchWithApiFallback(endpoint, {
        ...options,
        headers,
        credentials: "include",
      });
      if (!retryRes.ok) {
        const err = await retryRes.json().catch(() => ({
          statusCode: retryRes.status,
          message: retryRes.statusText,
        }));
        throw createApiError("Permintaan gagal.", err as ApiErrorPayload);
      }
      return parseApiResponse<T>(retryRes);
    } else {
      // Refresh gagal → clear tokens
      clearTokens();
      throw createApiError("Sesi telah berakhir. Silakan login kembali.", {
        statusCode: 401,
        message: "Sesi telah berakhir. Silakan login kembali.",
      });
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({
      statusCode: res.status,
      message: res.statusText,
    }));
    throw createApiError("Permintaan gagal.", err as ApiErrorPayload);
  }

  return parseApiResponse<T>(res);
}

async function parseApiResponse<T>(res: Response): Promise<T> {
  if (res.status === 204) {
    return undefined as T;
  }

  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return res.json() as Promise<T>;
  }

  const text = await res.text();
  return text as T;
}

async function tryRefreshToken(): Promise<boolean> {
  const refreshToken = getRefreshToken();

  try {
    const res = await fetchWithApiFallback("/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(
        refreshToken ? { refresh_token: refreshToken } : {},
      ),
    });

    if (!res.ok) return false;

    const data = (await res.json()) as { access_token: string };
    localStorage.setItem("access_token", data.access_token);
    return true;
  } catch {
    return false;
  }
}

// ─── Multipart Fetch wrapper (for file uploads) ─────────────────────────────

async function apiMultipartFetch<T>(
  endpoint: string,
  formData: FormData,
  method: "POST" | "PATCH" = "POST",
): Promise<T> {
  const headers: Record<string, string> = {};

  const token = getAccessToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetchWithApiFallback(endpoint, {
    method,
    headers,
    body: formData,
    credentials: "include",
  });

  if (res.status === 401) {
    const refreshed = await tryRefreshToken();
    if (refreshed) {
      const nextToken = getAccessToken();
      if (nextToken) {
        headers["Authorization"] = `Bearer ${nextToken}`;
      } else {
        delete headers["Authorization"];
      }
      const retryRes = await fetchWithApiFallback(endpoint, {
        method,
        headers,
        body: formData,
        credentials: "include",
      });
      if (!retryRes.ok) {
        const err = await retryRes.json().catch(() => ({
          statusCode: retryRes.status,
          message: retryRes.statusText,
        }));
        throw createApiError("Permintaan gagal.", err as ApiErrorPayload);
      }
      return parseApiResponse<T>(retryRes);
    } else {
      clearTokens();
      throw createApiError("Sesi telah berakhir. Silakan login kembali.", {
        statusCode: 401,
        message: "Sesi telah berakhir. Silakan login kembali.",
      });
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({
      statusCode: res.status,
      message: res.statusText,
    }));
    throw createApiError("Permintaan gagal.", err as ApiErrorPayload);
  }

  return parseApiResponse<T>(res);
}

// ─── Auth API ────────────────────────────────────────────────────────────────

export const authApi = {
  /** Login dengan email & password */
  login(dto: LoginDto): Promise<AuthTokens> {
    return apiFetch<AuthTokens>("/auth/login", {
      method: "POST",
      body: JSON.stringify(dto),
      skipAuthRefresh: true,
    });
  },

  /** Register user baru */
  register(dto: RegisterDto): Promise<{ message: string }> {
    const formData = new FormData();
    Object.entries(dto).forEach(([key, value]) => {
      formData.append(key, value instanceof File ? value : String(value));
    });
    return apiMultipartFetch<{ message: string }>("/auth/register", formData);
  },

  /** Kirim ulang email verifikasi */
  resendVerificationEmail(dto: { email: string }): Promise<{ message: string }> {
    return apiFetch<{ message: string }>("/auth/resend-verification", {
      method: "POST",
      body: JSON.stringify(dto),
      skipAuthRefresh: true,
    });
  },

  resendVerificationByToken(dto: VerifyEmailDto): Promise<{ message: string }> {
    return apiFetch<{ message: string }>("/auth/resend-verification-token", {
      method: "POST",
      body: JSON.stringify(dto),
      skipAuthRefresh: true,
    });
  },

  /** Verifikasi email lewat token dari email */
  verifyEmail(dto: VerifyEmailDto): Promise<{ message: string }> {
    return apiFetch<{ message: string }>("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify(dto),
      skipAuthRefresh: true,
    });
  },

  /** Ambil data user yang sedang login */
  getMe(): Promise<SafeUser> {
    return apiFetch<SafeUser>("/auth/me");
  },

  /** Update data profil user yang sedang login */
  updateMe(dto: UpdateMyProfileDto): Promise<SafeUser> {
    return apiFetch<SafeUser>("/auth/me", {
      method: "PATCH",
      body: JSON.stringify(dto),
    });
  },

  /** Ubah password user yang sedang login */
  changePassword(dto: ChangeMyPasswordDto): Promise<{ message: string }> {
    return apiFetch<{ message: string }>("/auth/me/password", {
      method: "PATCH",
      body: JSON.stringify(dto),
    });
  },

  /** Refresh access token */
  refresh(refreshToken?: string): Promise<{ access_token: string }> {
    return apiFetch<{ access_token: string }>("/auth/refresh", {
      method: "POST",
      body: JSON.stringify(refreshToken ? { refresh_token: refreshToken } : {}),
    });
  },

  logout(): Promise<{ message: string }> {
    return apiFetch<{ message: string }>("/auth/logout", {
      method: "POST",
    });
  },

  /** Request reset password token */
  forgotPassword(dto: ForgotPasswordDto): Promise<{ message: string }> {
    return apiFetch<{ message: string }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify(dto),
      skipAuthRefresh: true,
    });
  },

  forgotPasswordByNik(dto: ForgotPasswordNikDto): Promise<{ message: string; email_required?: boolean }> {
    return apiFetch<{ message: string; email_required?: boolean }>("/auth/forgot-password/nik", {
      method: "POST",
      body: JSON.stringify(dto),
      skipAuthRefresh: true,
    });
  },

  /** Reset password dengan token */
  resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    return apiFetch<{ message: string }>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(dto),
      skipAuthRefresh: true,
    });
  },
};

// ─── Fasilitasi API ──────────────────────────────────────────────────────────

export const fasilitasiApi = {
  /** Daftar master jenis lembaga */
  getJenisLembaga(): Promise<JenisLembagaMaster[]> {
    return apiFetch<JenisLembagaMaster[]>("/fasilitasi/jenis-lembaga");
  },

  /** Daftar semua jenis fasilitasi beserta paket */
  getAll(): Promise<JenisFasilitasi[]> {
    return apiFetch<JenisFasilitasi[]>("/fasilitasi");
  },

  /** Daftar paket by jenis fasilitasi */
  getPaketByJenis(jenisFasilitasiId: number): Promise<PaketFasilitasi[]> {
    return apiFetch<PaketFasilitasi[]>(`/fasilitasi/${jenisFasilitasiId}/paket`);
  },
};

// ─── Lembaga API ─────────────────────────────────────────────────────────────

export const lembagaApi = {
  /** Ambil lembaga milik user yang login */
  getMe(): Promise<Lembaga> {
    return apiFetch<Lembaga>("/lembaga/profile");
  },

  /** Update lembaga milik user */
  updateMe(dto: UpdateLembagaDto): Promise<Lembaga> {
    return apiFetch<Lembaga>("/lembaga/profile", {
      method: "PATCH",
      body: JSON.stringify(dto),
    });
  },

  updateKepalaLembaga(
    dto: UpdateKepalaLembagaDto,
    fileKtp?: File,
  ): Promise<Lembaga> {
    const formData = new FormData();
    formData.append("nama_depan", dto.nama_depan);
    formData.append("nama_belakang", dto.nama_belakang);
    if (dto.nik_ktp !== undefined) formData.append("nik_ktp", dto.nik_ktp);
    if (fileKtp) formData.append("file_ktp", fileKtp);
    return apiMultipartFetch<Lembaga>("/lembaga/kepala-lembaga", formData, "PATCH");
  },

  /** Upload sertifikat NIK */
  uploadSertifikatNik(dto: UploadSertifikatDto, file: File): Promise<unknown> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("nomor_nik", dto.nomor_nik);
    formData.append("tanggal_terbit", dto.tanggal_terbit);
    formData.append("tanggal_berlaku_sampai", dto.tanggal_berlaku_sampai);
    return apiMultipartFetch("/lembaga/me/sertifikat-nik", formData);
  },
};

// ─── Pengajuan API ───────────────────────────────────────────────────────────

export const pengajuanApi = {
  /** Submit pengajuan fasilitasi pentas */
  submitPentas(dto: CreatePengajuanPentasDto, proposalFile: File): Promise<Pengajuan> {
    const formData = new FormData();
    formData.append("proposal_file", proposalFile);
    Object.entries(dto).forEach(([key, value]) => {
      formData.append(key, String(value));
    });
    return apiMultipartFetch<Pengajuan>("/pengajuan/pentas", formData);
  },

  /** Submit pengajuan fasilitasi hibah */
  submitHibah(dto: CreatePengajuanHibahDto, proposalFile: File): Promise<Pengajuan> {
    const formData = new FormData();
    formData.append("proposal_file", proposalFile);
    Object.entries(dto).forEach(([key, value]) => {
      if (value !== undefined) formData.append(key, String(value));
    });
    return apiMultipartFetch<Pengajuan>("/pengajuan/hibah", formData);
  },

  /** Revisi pengajuan fasilitasi pentas setelah diminta admin */
  revisiPentas(pengajuanId: string, dto: UpdatePengajuanPentasDto, proposalFile?: File): Promise<Pengajuan> {
    const formData = new FormData();
    if (proposalFile) formData.append("proposal_file", proposalFile);
    Object.entries(dto).forEach(([key, value]) => {
      if (value !== undefined && value !== null) formData.append(key, String(value));
    });
    return apiMultipartFetch<Pengajuan>(`/pengajuan/${pengajuanId}/revisi/pentas`, formData, "PATCH");
  },

  /** Revisi pengajuan fasilitasi hibah setelah diminta admin */
  revisiHibah(pengajuanId: string, dto: UpdatePengajuanHibahDto, proposalFile?: File): Promise<Pengajuan> {
    const formData = new FormData();
    if (proposalFile) formData.append("proposal_file", proposalFile);
    Object.entries(dto).forEach(([key, value]) => {
      if (value !== undefined && value !== null) formData.append(key, String(value));
    });
    return apiMultipartFetch<Pengajuan>(`/pengajuan/${pengajuanId}/revisi/hibah`, formData, "PATCH");
  },

  /** Daftar pengajuan milik user */
  getMyPengajuan(): Promise<Pengajuan[]> {
    return apiFetch<Pengajuan[]>("/pengajuan");
  },

  /** Detail pengajuan (timeline) */
  getDetail(pengajuanId: string): Promise<Pengajuan> {
    return apiFetch<Pengajuan>(`/pengajuan/${pengajuanId}`);
  },

  /** Upload laporan kegiatan */
  uploadLaporan(pengajuanId: string, file: File): Promise<LaporanKegiatan> {
    const formData = new FormData();
    formData.append("file_laporan", file);
    return apiMultipartFetch<LaporanKegiatan>(`/pengajuan/${pengajuanId}/laporan`, formData);
  },
};

// ─── Notifikasi API ──────────────────────────────────────────────────────────

export const notifikasiApi = {
  /** Daftar notifikasi user */
  getAll(): Promise<Notifikasi[]> {
    return apiFetch<Notifikasi[] | { data?: unknown }>("/notifikasi").then((response) => {
      if (Array.isArray(response)) return response;
      if (response && typeof response === "object" && Array.isArray(response.data)) {
        return response.data as Notifikasi[];
      }
      return [];
    });
  },

  /** Tandai satu notifikasi sudah dibaca */
  markAsRead(notifikasiId: string): Promise<unknown> {
    return apiFetch(`/notifikasi/${notifikasiId}/baca`, { method: "PATCH" });
  },

  /** Tandai semua notifikasi sudah dibaca */
  markAllAsRead(): Promise<{ count: number }> {
    return apiFetch<{ count: number }>("/notifikasi/baca-semua", { method: "PATCH" });
  },
};

// ─── Admin Pengajuan API ─────────────────────────────────────────────────────

export const adminPengajuanApi = {
  /** Ringkasan dashboard admin (dengan filter) */
  getDashboard(filter?: FilterPengajuanDto): Promise<AdminDashboardSummary> {
    const params = new URLSearchParams();
    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined && value !== "") params.append(key, String(value));
      });
    }
    const qs = params.toString();
    return apiFetch<AdminDashboardSummary>(`/admin/pengajuan/dashboard${qs ? `?${qs}` : ""}`);
  },

  getStatistikPaket(filter?: FilterPengajuanDto): Promise<AdminPaketStatistikSummary> {
    const params = new URLSearchParams();
    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined && value !== "") params.append(key, String(value));
      });
    }
    const qs = params.toString();
    return apiFetch<AdminPaketStatistikSummary>(`/admin/pengajuan/statistik/paket${qs ? `?${qs}` : ""}`);
  },

  /** Daftar semua pengajuan (dengan filter) */
  getAll(filter?: FilterPengajuanDto): Promise<Pengajuan[]> {
    const params = new URLSearchParams();
    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined && value !== "") params.append(key, String(value));
      });
    }
    const qs = params.toString();
    return apiFetch<Pengajuan[] | { data?: Pengajuan[] }>(`/admin/pengajuan${qs ? `?${qs}` : ""}`).then((response) => {
      if (Array.isArray(response)) return response;
      return Array.isArray(response.data) ? response.data : [];
    });
  },

  /** Detail lengkap pengajuan */
  getDetail(pengajuanId: string): Promise<Pengajuan> {
    return apiFetch<Pengajuan>(`/admin/pengajuan/${pengajuanId}`);
  },

  getPaketTersedia(pengajuanId: string): Promise<PaketFasilitasi[]> {
    return apiFetch<PaketFasilitasi[]>(`/admin/pengajuan/${pengajuanId}/paket-tersedia`);
  },

  /** Setujui pemeriksaan */
  setujui(pengajuanId: string, dto: SetujuiPemeriksaanDto): Promise<Pengajuan> {
    return apiFetch<Pengajuan>(`/admin/pengajuan/${pengajuanId}/setujui`, {
      method: "PATCH",
      body: JSON.stringify(dto),
    });
  },

  /** Tolak pemeriksaan */
  tolak(pengajuanId: string, dto: TolakPemeriksaanDto, suratFile?: File): Promise<Pengajuan> {
    const formData = new FormData();
    formData.append("catatan_pemeriksaan", dto.catatan_pemeriksaan);
    if (suratFile) formData.append("surat_penolakan", suratFile);
    return apiMultipartFetch<Pengajuan>(`/admin/pengajuan/${pengajuanId}/tolak`, formData, "PATCH");
  },

  /** Set tanggal survey lapangan (Hibah) */
  setSurvey(pengajuanId: string, dto: SetSurveyDto): Promise<SurveyLapangan> {
    return apiFetch<SurveyLapangan>(`/admin/pengajuan/${pengajuanId}/survey`, {
      method: "POST",
      body: JSON.stringify(dto),
    });
  },

  /** Tandai survey lapangan selesai */
  selesaikanSurvey(pengajuanId: string): Promise<SurveyLapangan> {
    return apiFetch<SurveyLapangan>(`/admin/pengajuan/${pengajuanId}/survey/selesai`, {
      method: "PATCH",
    });
  },

  /** Tolak survey lapangan (Hibah) dengan surat penolakan opsional */
  tolakSurvey(
    pengajuanId: string,
    catatan: string,
    suratFile?: File,
  ): Promise<SurveyLapangan> {
    if (!suratFile) {
      return apiFetch<SurveyLapangan>(`/admin/pengajuan/${pengajuanId}/survey/tolak`, {
        method: "PATCH",
        body: JSON.stringify({ catatan }),
      });
    }
    const formData = new FormData();
    formData.append("catatan", catatan);
    formData.append("surat_penolakan", suratFile);
    return apiMultipartFetch<SurveyLapangan>(`/admin/pengajuan/${pengajuanId}/survey/tolak`, formData, "PATCH");
  },

  /** Upload surat persetujuan */
  uploadSuratPersetujuan(
    pengajuanId: string,
    dto: { nomor_surat?: string; tanggal_terbit: string },
    file: File,
  ): Promise<SuratPersetujuan> {
    const formData = new FormData();
    formData.append("surat_file", file);
    formData.append("tanggal_terbit", dto.tanggal_terbit);
    if (dto.nomor_surat) formData.append("nomor_surat", dto.nomor_surat);
    return apiMultipartFetch<SuratPersetujuan>(`/admin/pengajuan/${pengajuanId}/surat-persetujuan`, formData);
  },

  /** Konfirmasi surat persetujuan sudah ditandatangani */
  konfirmasiSuratPersetujuan(pengajuanId: string): Promise<SuratPersetujuan> {
    return apiFetch<SuratPersetujuan>(`/admin/pengajuan/${pengajuanId}/surat-persetujuan/konfirmasi`, {
      method: "PATCH",
    });
  },

  /** Setujui laporan kegiatan */
  setujuiLaporan(pengajuanId: string): Promise<LaporanKegiatan> {
    return apiFetch<LaporanKegiatan>(`/admin/pengajuan/${pengajuanId}/laporan/setujui`, {
      method: "PATCH",
    });
  },

  /** Tolak laporan kegiatan (opsional lampiran surat penolakan) */
  tolakLaporan(pengajuanId: string, dto: TolakLaporanDto, suratFile?: File): Promise<LaporanKegiatan> {
    if (!suratFile) {
      return apiFetch<LaporanKegiatan>(`/admin/pengajuan/${pengajuanId}/laporan/tolak`, {
        method: "PATCH",
        body: JSON.stringify(dto),
      });
    }

    const formData = new FormData();
    formData.append("catatan_admin", dto.catatan_admin);
    formData.append("surat_penolakan", suratFile);
    return apiMultipartFetch<LaporanKegiatan>(`/admin/pengajuan/${pengajuanId}/laporan/tolak`, formData, "PATCH");
  },

  /** Ubah status step timeline secara fleksibel */
  updateTimelineStatus(pengajuanId: string, dto: UpdateTimelineStatusDto, suratFile?: File): Promise<Pengajuan> {
    if (suratFile) {
      const formData = new FormData();
      formData.append("step", dto.step);
      formData.append("status", dto.status);
      if (dto.note) formData.append("note", dto.note);
      formData.append("surat_penolakan", suratFile);
      return apiMultipartFetch<Pengajuan>(`/admin/pengajuan/${pengajuanId}/timeline/status`, formData, "PATCH");
    }

    return apiFetch<Pengajuan>(`/admin/pengajuan/${pengajuanId}/timeline/status`, {
      method: "PATCH",
      body: JSON.stringify(dto),
    });
  },

  /** Upload bukti pencairan dana (Pentas) */
  uploadBuktiPencairan(
    pengajuanId: string,
    dto: { total_dana: string; tanggal_pencairan: string },
    file: File,
  ): Promise<PencairanDana> {
    const formData = new FormData();
    formData.append("bukti_transfer", file);
    formData.append("total_dana", dto.total_dana);
    formData.append("tanggal_pencairan", dto.tanggal_pencairan);
    return apiMultipartFetch<PencairanDana>(`/admin/pengajuan/${pengajuanId}/pencairan`, formData);
  },

  /** Konfirmasi pencairan dana selesai */
  selesaikanPencairan(pengajuanId: string): Promise<PencairanDana> {
    return apiFetch<PencairanDana>(`/admin/pengajuan/${pengajuanId}/pencairan/selesai`, {
      method: "PATCH",
    });
  },

  /** Upload bukti pengiriman sarana (Hibah) */
  uploadBuktiPengiriman(
    pengajuanId: string,
    dto: { tanggal_pengiriman: string; catatan?: string },
    file: File,
  ): Promise<PengirimanSarana> {
    const formData = new FormData();
    formData.append("bukti_pengiriman", file);
    formData.append("tanggal_pengiriman", dto.tanggal_pengiriman);
    if (dto.catatan) formData.append("catatan", dto.catatan);
    return apiMultipartFetch<PengirimanSarana>(`/admin/pengajuan/${pengajuanId}/pengiriman`, formData);
  },
};
// ─── Admin Fasilitasi API ────────────────────────────────────────────────────
export const adminFasilitasiApi = {
  getAll(): Promise<AdminJenisFasilitasi[]> {
    return apiFetch<AdminJenisFasilitasi[]>("/admin/fasilitasi");
  },

  getJenisLembaga(): Promise<{ jenis_lembaga_id: number; nama: string; created_at: string }[]> {
    return apiFetch<{ jenis_lembaga_id: number; nama: string; created_at: string }[]>('/admin/fasilitasi/jenis-lembaga');
  },

  createJenisLembaga(dto: { nama: string }): Promise<{ jenis_lembaga_id: number; nama: string; created_at: string }> {
    return apiFetch<{ jenis_lembaga_id: number; nama: string; created_at: string }>('/admin/fasilitasi/jenis-lembaga', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  },

  updateJenisLembaga(
    jenisLembagaId: number,
    dto: { nama: string },
  ): Promise<{ jenis_lembaga_id: number; nama: string; created_at: string }> {
    return apiFetch<{ jenis_lembaga_id: number; nama: string; created_at: string }>(`/admin/fasilitasi/jenis-lembaga/${jenisLembagaId}`, {
      method: 'PATCH',
      body: JSON.stringify(dto),
    });
  },

  deleteJenisLembaga(jenisLembagaId: number): Promise<unknown> {
    return apiFetch(`/admin/fasilitasi/jenis-lembaga/${jenisLembagaId}`, {
      method: 'DELETE',
    });
  },

  getKuotaByJenis(jenisFasilitasiId: number): Promise<PaketFasilitasi[]> {
    return apiFetch<PaketFasilitasi[]>(`/admin/fasilitasi/${jenisFasilitasiId}/kuota`);
  },

  createKuota(
    jenisFasilitasiId: number,
    dto: {
      nama_paket: string;
      kuota: number;
      nilai_bantuan?: string;
      catatan?: string;
      frekuensi_pengajuan?: "SEKALI_SETAHUN" | "BERKALI_KALI";
    },
  ): Promise<PaketFasilitasi> {
    return apiFetch<PaketFasilitasi>(`/admin/fasilitasi/${jenisFasilitasiId}/paket`, {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  },

  updateKuota(
    paketId: string,
    dto: {
      nama_paket?: string;
      kuota?: number;
      nilai_bantuan?: string;
      catatan?: string;
      frekuensi_pengajuan?: "SEKALI_SETAHUN" | "BERKALI_KALI";
    },
  ): Promise<PaketFasilitasi> {
    return apiFetch<PaketFasilitasi>(`/admin/fasilitasi/paket/${paketId}`, {
      method: 'PATCH',
      body: JSON.stringify(dto),
    });
  },

  deleteKuota(paketId: string): Promise<unknown> {
    return apiFetch(`/admin/fasilitasi/paket/${paketId}`, {
      method: 'DELETE',
    });
  },

  createPaket(
    jenisFasilitasiId: number,
    dto: {
      nama_paket: string;
      kuota: number;
      nilai_bantuan?: string;
      catatan?: string;
      frekuensi_pengajuan?: "SEKALI_SETAHUN" | "BERKALI_KALI";
    },
  ): Promise<PaketFasilitasi> {
    return apiFetch<PaketFasilitasi>(
      `/admin/fasilitasi/${jenisFasilitasiId}/paket`,
      { method: "POST", body: JSON.stringify(dto) },
    );
  },

  updatePaket(
    paketId: string,
    dto: {
      nama_paket?: string;
      kuota?: number;
      nilai_bantuan?: string;
      catatan?: string;
      frekuensi_pengajuan?: "SEKALI_SETAHUN" | "BERKALI_KALI";
    },
  ): Promise<PaketFasilitasi> {
    return apiFetch<PaketFasilitasi>(`/admin/fasilitasi/paket/${paketId}`, {
      method: "PATCH",
      body: JSON.stringify(dto),
    });
  },

  deletePaket(paketId: string): Promise<unknown> {
    return apiFetch(`/admin/fasilitasi/paket/${paketId}`, {
      method: "DELETE",
    });
  },

  uploadTemplateProposal(
    jenisFasilitasiId: number,
    file: File,
  ): Promise<AdminJenisFasilitasi> {
    const formData = new FormData();
    formData.append("file", file);
    return apiMultipartFetch<AdminJenisFasilitasi>(
      `/admin/fasilitasi/${jenisFasilitasiId}/template/proposal`,
      formData,
    );
  },

  uploadTemplateLaporan(
    jenisFasilitasiId: number,
    file: File,
  ): Promise<AdminJenisFasilitasi> {
    const formData = new FormData();
    formData.append("file", file);
    return apiMultipartFetch<AdminJenisFasilitasi>(
      `/admin/fasilitasi/${jenisFasilitasiId}/template/laporan`,
      formData,
    );
  },

  uploadTemplatePanduan(
    jenisFasilitasiId: number,
    file: File,
  ): Promise<AdminJenisFasilitasi> {
    const formData = new FormData();
    formData.append("file", file);
    return apiMultipartFetch<AdminJenisFasilitasi>(
      `/admin/fasilitasi/${jenisFasilitasiId}/template/panduan`,
      formData,
    );
  },
};

// ─── Admin Pengaturan Akun API ──────────────────────────────────────────────

export const adminAkunApi = {
  getAllAdmins(): Promise<AdminAccount[]> {
    return apiFetch<AdminAccount[]>('/admin/pengaturan-akun/admins');
  },

  getAdminById(userId: string): Promise<AdminAccount> {
    return apiFetch<AdminAccount>(`/admin/pengaturan-akun/admins/${userId}`);
  },

  createAdmin(dto: CreateAdminAccountDto): Promise<AdminAccount> {
    return apiFetch<AdminAccount>('/admin/pengaturan-akun/admins', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  },

  updateAdmin(userId: string, dto: UpdateAdminAccountDto): Promise<AdminAccount> {
    return apiFetch<AdminAccount>(`/admin/pengaturan-akun/admins/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify(dto),
    });
  },

  resetPassword(userId: string, dto?: ResetAdminPasswordDto): Promise<{ message: string }> {
    return apiFetch<{ message: string }>(`/admin/pengaturan-akun/admins/${userId}/reset-password`, {
      method: 'PATCH',
      ...(dto?.note ? { body: JSON.stringify(dto) } : {}),
    });
  },

  deleteAdmin(userId: string): Promise<{ message: string }> {
    return apiFetch<{ message: string }>(`/admin/pengaturan-akun/admins/${userId}`, {
      method: 'DELETE',
    });
  },
};

// ─── Admin Lembaga Budaya API ──────────────────────────────────────────────

type AdminLembagaListResponse =
  | AdminLembaga[]
  | {
      data?: AdminLembaga[] | { data?: AdminLembaga[]; items?: AdminLembaga[] };
      items?: AdminLembaga[];
    };

type AdminLembagaResponse =
  | AdminLembaga
  | {
      data?: AdminLembaga;
      lembaga?: AdminLembaga;
      lembaga_budaya?: AdminLembaga;
    };

type ApiRecord = Record<string, unknown>;

function isApiRecord(value: unknown): value is ApiRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function readString(source: ApiRecord, keys: string[]): string | null {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === "string" && value.trim() !== "") return value;
    if (typeof value === "number") return String(value);
  }
  return null;
}

function readObject(source: ApiRecord, keys: string[]): ApiRecord {
  for (const key of keys) {
    const value = source[key];
    if (isApiRecord(value)) return value;
  }
  return {};
}

function readStringFromSources(sources: ApiRecord[], keys: string[]): string | null {
  for (const source of sources) {
    const value = readString(source, keys);
    if (value) return value;
  }
  return null;
}

function unwrapAdminLembaga(response: AdminLembagaResponse | unknown): ApiRecord {
  if (!isApiRecord(response)) return {};
  const wrapped = response.data ?? response.lembaga ?? response.lembaga_budaya;
  return isApiRecord(wrapped) ? wrapped : response;
}

function normalizeAdminLembagaItem(response: AdminLembagaResponse | unknown): AdminLembaga {
  const source = unwrapAdminLembaga(response);
  const user = readObject(source, ["user", "users", "akun"]);
  const lembaga = readObject(source, ["lembaga_budaya", "lembaga", "profile"]);
  const userLembaga = readObject(user, ["lembaga_budaya", "lembaga", "profile"]);
  const lembagaSources = [source, lembaga, userLembaga, user];
  const sertifikatNik = readObject(source, ["sertifikat_nik", "sertifikatNik", "sertifikat"]);
  const kepala = readObject(source, ["kepala_lembaga", "kepalaLembaga", "kepala"]);

  return {
    ...(source as unknown as AdminLembaga),
    user: isApiRecord(source.user)
      ? (source.user as unknown as AdminLembaga["user"])
      : isApiRecord(source.users)
        ? (source.users as unknown as AdminLembaga["user"])
        : undefined,
    sertifikat_nik: isApiRecord(source.sertifikat_nik)
      ? (source.sertifikat_nik as unknown as AdminLembaga["sertifikat_nik"])
      : isApiRecord(sertifikatNik)
        ? (sertifikatNik as unknown as AdminLembaga["sertifikat_nik"])
        : null,
    nama_lembaga: readStringFromSources(lembagaSources, ["nama_lembaga", "namaLembaga", "nama"]) ?? "",
    jenis_lembaga: readStringFromSources(lembagaSources, ["jenis_lembaga", "jenisLembaga"]) ?? readStringFromSources(lembagaSources, ["jenis_kesenian", "jenisKesenian"]),
    jenis_kesenian: readStringFromSources(lembagaSources, ["jenis_lembaga", "jenisLembaga"]) ?? readStringFromSources(lembagaSources, ["jenis_kesenian", "jenisKesenian"]) ?? "",
    nik_lembaga: readStringFromSources(lembagaSources, ["nik_lembaga", "nikLembaga"]) ?? readString(sertifikatNik, ["nomor_nik", "nomorNik"]),
    masa_berlaku_sampai:
      readString(source, ["masa_berlaku_sampai", "masaBerlakuSampai", "tanggal_berlaku"])
      ?? readString(sertifikatNik, ["tanggal_berlaku_sampai", "tanggalBerlakuSampai"]),
    email: readString(source, ["email"]) ?? readString(user, ["email"]) ?? "",
    no_hp: readString(source, ["no_hp", "no_telp", "phone"]) ?? readString(user, ["no_telp", "no_hp", "phone"]) ?? "",
    alamat: readStringFromSources(lembagaSources, ["alamat", "address", "alamat_lengkap", "alamatLengkap"]) ?? "",
    kepala_nik_ktp: readString(source, ["kepala_nik_ktp", "nik_ktp"]) ?? readString(kepala, ["nik_ktp", "nik", "kepala_nik_ktp"]),
    kepala_nama_depan: readString(source, ["kepala_nama_depan", "nama_depan"]) ?? readString(kepala, ["nama_depan", "first_name"]),
    kepala_nama_belakang: readString(source, ["kepala_nama_belakang", "nama_belakang"]) ?? readString(kepala, ["nama_belakang", "last_name"]),
    kepala_file_ktp: readString(source, ["kepala_file_ktp", "file_ktp"]) ?? readString(kepala, ["file_ktp", "ktp_file"]),
    provinsi: displayDiyRegionValue("provinsi", readStringFromSources(lembagaSources, ["provinsi", "province", "provinsi_id", "provinsiId"])),
    kabupaten_kota: displayDiyRegionValue("kabupaten_kota", readStringFromSources(lembagaSources, ["kabupaten_kota", "kabupatenKota", "kabupaten", "kabupaten_id", "kabupatenId", "kota", "kota_id", "kotaId"])),
    kecamatan: displayDiyRegionValue("kecamatan", readStringFromSources(lembagaSources, ["kecamatan", "kecamatan_id", "kecamatanId", "district", "district_id", "districtId"])),
    kelurahan_desa: displayDiyRegionValue("kelurahan_desa", readStringFromSources(lembagaSources, ["kelurahan_desa", "kelurahanDesa", "desa_kelurahan", "kelurahan", "desa", "kelurahan_id", "kelurahanId", "desa_id", "desaId"])),
    kode_pos: readStringFromSources(lembagaSources, ["kode_pos", "kodePos", "postal_code", "postalCode"]),
    nomor_rekening: readString(source, ["nomor_rekening", "nomorRekening"]),
    nama_pemegang_rekening: readString(source, ["nama_pemegang_rekening", "namaPemegangRekening"]),
    nama_bank: readString(source, ["nama_bank", "namaBank"]),
    avatar: readString(source, ["avatar", "avatar_url", "avatar_file"]) ?? readString(user, ["avatar", "avatar_url", "avatar_file"]),
  };
}

export function normalizeAdminLembagaForTest(response: AdminLembagaResponse | unknown): AdminLembaga {
  return normalizeAdminLembagaItem(response);
}

function normalizeAdminLembagaList(response: AdminLembagaListResponse): AdminLembaga[] {
  if (Array.isArray(response)) return response.map(normalizeAdminLembagaItem);
  if (Array.isArray(response.data)) return response.data.map(normalizeAdminLembagaItem);
  if (isApiRecord(response.data) && Array.isArray(response.data.data)) return response.data.data.map(normalizeAdminLembagaItem);
  if (isApiRecord(response.data) && Array.isArray(response.data.items)) return response.data.items.map(normalizeAdminLembagaItem);
  if (Array.isArray(response.items)) return response.items.map(normalizeAdminLembagaItem);
  return [];
}

function normalizeAdminLembaga(response: AdminLembagaResponse): AdminLembaga {
  return normalizeAdminLembagaItem(response);
}

export const adminLembagaApi = {
  getAll(): Promise<AdminLembaga[]> {
    return apiFetch<AdminLembagaListResponse>("/admin/lembaga").then(normalizeAdminLembagaList);
  },

  getDetail(lembagaId: string): Promise<AdminLembaga> {
    return apiFetch<AdminLembagaResponse>(`/admin/lembaga/${lembagaId}`).then(normalizeAdminLembaga);
  },

  updateInformasi(
    lembagaId: string,
    dto: UpdateAdminLembagaInformasiDto,
    files?: {
      sertifikat_file?: File | null;
      file_ktp?: File | null;
    },
  ): Promise<AdminLembaga> {
    const formData = new FormData();

    Object.entries(dto).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        formData.append(key, String(value));
      }
    });

    if (files?.sertifikat_file) {
      formData.append("sertifikat_file", files.sertifikat_file);
    }
    if (files?.file_ktp) {
      formData.append("file_ktp", files.file_ktp);
    }

    return apiMultipartFetch<AdminLembagaResponse>(
      `/admin/lembaga/${lembagaId}/informasi`,
      formData,
      "PATCH",
    ).then(normalizeAdminLembaga);
  },

  resetPassword(lembagaId: string, dto: ResetLembagaPasswordDto): Promise<{ message?: string }> {
    return apiFetch<{ message?: string }>(`/admin/lembaga/${lembagaId}/password`, {
      method: "PATCH",
      body: JSON.stringify(dto),
    });
  },

  delete(lembagaId: string): Promise<{ message?: string } | undefined> {
    return apiFetch<{ message?: string } | undefined>(`/admin/lembaga/${lembagaId}`, {
      method: "DELETE",
    });
  },
};

// ─── Data Wilayah API ───────────────────────────────────────────────────────

export const wilayahApi = {
  getProvinsi(): Promise<RegionItem[]> {
    return apiFetch<RegionItem[]>("/regions/provinsi");
  },

  getKabupaten(provinsiId: string): Promise<RegionItem[]> {
    return apiFetch<RegionItem[]>(`/regions/kabupaten?provinsi_id=${encodeURIComponent(provinsiId)}`);
  },

  getKecamatan(kabupatenId: string): Promise<RegionItem[]> {
    return apiFetch<RegionItem[]>(`/regions/kecamatan?kabupaten_id=${encodeURIComponent(kabupatenId)}`);
  },

  getKelurahan(kecamatanId: string): Promise<RegionItem[]> {
    return apiFetch<RegionItem[]>(`/regions/kelurahan?kecamatan_id=${encodeURIComponent(kecamatanId)}`);
  },
};




