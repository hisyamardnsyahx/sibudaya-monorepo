"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { trim } from "lodash";
import {
  ArrowLeftIcon,
  AuthCard,
  AuthFieldError,
  AuthHeading,
  AuthInput,
  AuthLogo,
  AuthPageShell,
  AuthPasswordInput,
  AuthPrimaryButton,
} from "@/app/components/auth/auth-ui";
import { authApi, isApiAuthEnabled } from "@/app/lib/api";
import { withBasePath } from "@/app/lib/base-path";
import { useToast } from "@/app/lib/toast-context";
import {
  requestResetEmailSchema,
  requestResetSchema,
  resetPasswordSchema,
  type RequestResetEmailFormValues,
  type RequestResetFormValues,
  type ResetPasswordFormValues,
} from "@/app/lib/form-schemas";

type Step = "nik" | "email" | "sent" | "reset";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordContent />
    </Suspense>
  );
}

function ResetPasswordContent() {
  const { showToast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const tokenFromQuery = useMemo(() => trim(searchParams.get("token") ?? ""), [searchParams]);
  const [step, setStep] = useState<Step>(tokenFromQuery ? "reset" : "nik");

  // Step 1 — request reset token
  const [resetToken, setResetToken] = useState(tokenFromQuery);

  useEffect(() => {
    if (tokenFromQuery) {
      setResetToken(tokenFromQuery);
      setStep("reset");
    }
  }, [tokenFromQuery]);

  const {
    register: requestRegister,
    handleSubmit: handleRequestSubmit,
    watch: watchRequest,
    formState: { errors: requestErrors },
  } = useForm<RequestResetFormValues>({
    resolver: zodResolver(requestResetSchema),
    mode: "onChange",
    defaultValues: { nik_lembaga: "", email: "" },
  });

  const {
    register: emailRegister,
    handleSubmit: handleEmailSubmit,
    watch: watchEmail,
    formState: { errors: emailErrors },
  } = useForm<RequestResetEmailFormValues>({
    resolver: zodResolver(requestResetEmailSchema),
    mode: "onChange",
    defaultValues: { email: "" },
  });

  const {
    register: resetRegister,
    handleSubmit: handleResetSubmit,
    watch: watchReset,
    reset: resetForm,
    formState: { errors: resetErrors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onChange",
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  const nikLembaga = watchRequest("nik_lembaga");
  const email = watchEmail("email");
  const newPassword = watchReset("newPassword");
  const confirmPassword = watchReset("confirmPassword");

  // Shared
  const [, setError] = useState<string | null>(null);
  const [, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [verifiedNik, setVerifiedNik] = useState("");
  const [, setResetEmailSentTo] = useState("");

  // ─── Step 1: Cek NIK lembaga ─────────────────────────────────────────────

  const onCheckNik = handleRequestSubmit(async (values) => {
    setError(null);
    setSuccess(null);

    setLoading(true);
    try {
      const nik = trim(values.nik_lembaga);
      if (!isApiAuthEnabled()) {
        setVerifiedNik(nik);
        setSuccess("Mode tanpa API aktif. Masukkan email akun Anda.");
        showToast("Mode tanpa API aktif. Masukkan email akun Anda.", "info");
        setStep("email");
        return;
      }

      const data = await authApi.forgotPasswordByNik({ nik_lembaga: nik });
      setVerifiedNik(nik);
      setSuccess(data.message);
      showToast(data.message || "Jika NIK terdaftar, email reset akan dikirim.", "success");
      setStep("sent");
    } catch (err: unknown) {
      const apiErr = err as { message?: string | string[]; statusCode?: number };
      const message = Array.isArray(apiErr.message)
        ? apiErr.message.join(". ")
        : apiErr.message;
      const fallback = message ?? "NIK lembaga tidak terdaftar.";
      setError(fallback);
      showToast(fallback, "error");
    } finally {
      setLoading(false);
    }
  });

  // ─── Step 2: Cek email akun ──────────────────────────────────────────────

  const onRequestReset = handleEmailSubmit(async (values) => {
    setError(null);
    setSuccess(null);

    setLoading(true);
    try {
      const emailAddress = trim(values.email);
      if (!isApiAuthEnabled()) {
        setResetEmailSentTo(emailAddress);
        setSuccess("Mode tanpa API aktif. Link reset dianggap terkirim.");
        showToast("Mode tanpa API aktif. Link reset dianggap terkirim.", "info");
        setStep("sent");
        return;
      }

      const data = await authApi.forgotPasswordByNik({ nik_lembaga: verifiedNik, email: emailAddress });
      setResetEmailSentTo(emailAddress);
      setSuccess(data.message);
      showToast(data.message || "Link reset password sudah dikirim ke email.", "success");
      setStep("sent");
    } catch (err: unknown) {
      const apiErr = err as { message?: string | string[] };
      const message = Array.isArray(apiErr.message) ? apiErr.message.join(". ") : apiErr.message;
      const fallback = message ?? "email yang anda masukan tidak sama dengan akun anda";
      setError(fallback);
      showToast(fallback, "error");
    } finally {
      setLoading(false);
    }
  });

  // ─── Step 2: Reset password ──────────────────────────────────────────────

  const onResetPassword = handleResetSubmit(async (values) => {
    setError(null);
    setSuccess(null);

    setLoading(true);
    try {
      if (!isApiAuthEnabled()) {
        setSuccess("Password lokal berhasil diperbarui. Silakan login kembali.");
        showToast("Password lokal berhasil diperbarui. Silakan login kembali.", "success");
        resetForm({ newPassword: "", confirmPassword: "" });
        router.replace(withBasePath("/login"));
        return;
      }

      const data = await authApi.resetPassword({
        token: resetToken,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });
      setSuccess(data.message + " Silakan login dengan password baru.");
      showToast(data.message + " Silakan login dengan password baru.", "success");
      resetForm({ newPassword: "", confirmPassword: "" });
      router.replace(withBasePath("/login"));
    } catch (err: unknown) {
      const apiErr = err as { message?: string | string[]; statusCode?: number };
      if (Array.isArray(apiErr.message)) {
        const message = apiErr.message.join(". ");
        setError(message);
        showToast(message, "error");
      } else {
        const message = apiErr.message ?? "Gagal reset password. Coba lagi.";
        setError(message);
        showToast(message, "error");
      }
    } finally {
      setLoading(false);
    }
  });

  return (
    <AuthPageShell>
      <AuthCard>
        <AuthLogo />

        {step === "sent" ? (
          <>
            <AuthHeading
              title="Cek Email Kamu"
              description="Jika NIK terdaftar, email reset akan dikirim. Buka link tersebut untuk mengatur password baru."
              descriptionClassName="mx-auto max-w-[360px] text-[16px] font-normal leading-6 text-[rgba(38,43,67,0.7)]"
            />

            <form onSubmit={onCheckNik} noValidate className="mt-5">
              <AuthPrimaryButton loading={loading}>
                Kirim Ulang Link
              </AuthPrimaryButton>
            </form>
          </>
        ) : step === "nik" ? (
          <>
            <AuthHeading
              title="Lupa Password"
              description="Masukkan NIK lembaga untuk mengecek apakah akun lembaga terdaftar."
              descriptionClassName="mx-auto max-w-[340px] text-[16px] font-normal leading-6 text-[rgba(38,43,67,0.7)]"
            />

            <form onSubmit={onCheckNik} noValidate className="mt-5 space-y-4">
              <AuthInput
                type="text"
                placeholder="NIK lembaga"
                {...requestRegister("nik_lembaga")}
                value={nikLembaga}
                isError={Boolean(requestErrors.nik_lembaga)}
                onChange={(e) => requestRegister("nik_lembaga").onChange(e)}
                autoComplete="username"
                required
              />
              <AuthFieldError message={requestErrors.nik_lembaga?.message} />

              <AuthPrimaryButton loading={loading}>
                Kirim
              </AuthPrimaryButton>
            </form>
          </>
        ) : step === "email" ? (
          <>
            <AuthHeading
              title="Konfirmasi Email"
              description="Masukkan email yang sesuai dengan akun lembaga kamu."
              descriptionClassName="mx-auto max-w-[340px] text-[16px] font-normal leading-6 text-[rgba(38,43,67,0.7)]"
            />

            <form onSubmit={onRequestReset} noValidate className="mt-5 space-y-4">
              <AuthInput
                type="email"
                placeholder="email"
                {...emailRegister("email")}
                value={email}
                isError={Boolean(emailErrors.email)}
                onChange={(e) => emailRegister("email").onChange(e)}
                autoComplete="email"
                required
              />
              <AuthFieldError message={emailErrors.email?.message} />

              <AuthPrimaryButton loading={loading}>
                Kirim Link Reset
              </AuthPrimaryButton>
            </form>
          </>
        ) : (
          <>
            <AuthHeading
              title="Atur Ulang Password"
              description="Password baru harus berbeda dari password sebelumnya"
              descriptionClassName="mx-auto max-w-[320px] text-[16px] font-normal leading-6 text-[rgba(38,43,67,0.7)]"
            />

            <form onSubmit={onResetPassword} noValidate className="mt-5 space-y-4">
              <AuthPasswordInput
                placeholder="Password baru (min. 8 karakter)"
                {...resetRegister("newPassword")}
                value={newPassword}
                isError={Boolean(resetErrors.newPassword)}
                onChange={(e) => resetRegister("newPassword").onChange(e)}
                autoComplete="new-password"
                required
              />
              <AuthFieldError message={resetErrors.newPassword?.message} />

              <AuthPasswordInput
                placeholder="Konfirmasi password"
                {...resetRegister("confirmPassword")}
                value={confirmPassword}
                isError={Boolean(resetErrors.confirmPassword)}
                onChange={(e) => resetRegister("confirmPassword").onChange(e)}
                autoComplete="new-password"
                required
              />
              <AuthFieldError message={resetErrors.confirmPassword?.message} />

              <AuthPrimaryButton loading={loading}>
                Konfirmasi
              </AuthPrimaryButton>
            </form>
          </>
        )}

        <div className="mt-4 flex w-full items-center justify-between">
          <Link
            href={withBasePath("/login")}
            className="flex items-center gap-1.5 text-[15px] font-normal leading-5.5 text-[#c23513] hover:underline"
          >
            <ArrowLeftIcon />
            <span>Back to login</span>
          </Link>
          <button
            type="button"
            onClick={() => setIsEmailModalOpen(true)}
            className="text-[15px] font-normal leading-5.5 text-[rgba(38,43,67,0.7)] hover:underline"
          >
            Lupa Email?
          </button>
        </div>
      </AuthCard>

      {isEmailModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-[560px] rounded-[10px] bg-white p-8 shadow-[0_4px_14px_0_rgba(38,43,67,0.16)]">
            <h2 className="mb-4 text-[18px] font-semibold text-[rgba(38,43,67,0.9)]">
              Lupa Email?
            </h2>
            
            <div className="text-[14px] leading-[22px] text-[rgba(38,43,67,0.7)]">
              <p className="mb-3">
                Silakan hubungi Call Center Dinas Kebudayaan DIY atau datang ke kantor Dinas Kebudayaan pada jam kerja dengan membawa:
              </p>
              
              <ul className="mb-3 ml-5 list-disc space-y-1">
                <li>Fotokopi NIK (Nomor Induk Kebudayaan)</li>
                <li>Fotokopi KTP Kepala Lembaga Budaya</li>
              </ul>
              
              <p className="mb-6">
                Tim Dinas Kebudayaan DIY akan membantu proses pemulihan akun kamu.
              </p>
            </div>
            
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setIsEmailModalOpen(false)}
                className="h-9.5 rounded-lg bg-[#c23513] px-6 text-[15px] font-medium text-white transition-colors hover:bg-[#a62c10]"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </AuthPageShell>
  );
}
