"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeftIcon,
  AuthHeading,
  AuthLogo,
  AuthPrimaryButton,
} from "@/app/components/auth/auth-ui";
import { authApi } from "@/app/lib/api";
import { getLoginPath } from "@/app/lib/auth-routes";
import { withBasePath } from "@/app/lib/base-path";
import { useToast } from "@/app/lib/toast-context";

type VerificationState = "loading" | "success" | "error";

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailContent />
    </Suspense>
  );
}

function VerifyEmailContent() {
  const { showToast } = useToast();
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";
  const [state, setState] = useState<VerificationState>(token ? "loading" : "error");
  const [message, setMessage] = useState(
    token ? "Sedang memverifikasi email..." : "Token verifikasi tidak ditemukan.",
  );
  const [canResend, setCanResend] = useState(false);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (!token) return;

    let ignore = false;

    async function verifyEmail() {
      try {
        const data = await authApi.verifyEmail({ token });
        if (ignore) return;
        const successMessage = data.message || "Email berhasil diverifikasi. Silakan login.";
        setState("success");
        setMessage(successMessage);
        setCanResend(false);
        showToast(successMessage, "success");
      } catch (err) {
        if (ignore) return;
        const apiErr = err as { message?: string | string[] };
        const errorMessage = Array.isArray(apiErr.message)
          ? apiErr.message.join(", ")
          : apiErr.message ?? "Verifikasi email gagal. Link mungkin sudah kedaluwarsa.";
        const normalizedMessage = errorMessage.toLowerCase();
        const isExpired = normalizedMessage.includes("expired") || normalizedMessage.includes("kadaluarsa") || normalizedMessage.includes("kedaluwarsa");
        const displayMessage = isExpired ? "Link kadaluarsa." : errorMessage;
        setState("error");
        setMessage(displayMessage);
        setCanResend(isExpired);
        showToast(displayMessage, "error");
      }
    }

    void verifyEmail();

    return () => {
      ignore = true;
    };
  }, [showToast, token]);

  const isLoading = state === "loading";
  const isSuccess = state === "success";

  async function resendVerificationEmail() {
    if (!token) return;
    setIsResending(true);
    try {
      const data = await authApi.resendVerificationByToken({ token });
      const successMessage = data.message || "Email verifikasi baru sudah dikirim. Silakan cek email Anda.";
      setMessage(successMessage);
      setCanResend(false);
      showToast(successMessage, "success");
    } catch (err) {
      const apiErr = err as { message?: string | string[] };
      const errorMessage = Array.isArray(apiErr.message)
        ? apiErr.message.join(", ")
        : apiErr.message ?? "Gagal mengirim ulang email verifikasi.";
      setMessage(errorMessage);
      showToast(errorMessage, "error");
    } finally {
      setIsResending(false);
    }
  }

  return (
    <main className="flex min-h-screen bg-white font-sans">
      <div className="hidden lg:block w-[32%] max-w-[420px] min-w-[320px] relative overflow-hidden bg-white">
        <Image
          src={withBasePath("/figma/gambar tugu form.png")}
          alt="Tugu Jogja"
          fill
          className="object-contain object-left-bottom"
          priority
        />
      </div>

      <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-10 lg:px-16 xl:px-24">
        <div className="w-full max-w-[460px] text-center">
          <AuthLogo />
          <AuthHeading
            title={isLoading ? "Verifikasi Email" : isSuccess ? "Email Terverifikasi" : "Verifikasi Gagal"}
            description={message}
            descriptionClassName="mx-auto max-w-[360px] text-[16px] font-normal leading-6 text-[rgba(38,43,67,0.7)]"
          />

          <div className="mt-5">
            {canResend ? (
              <AuthPrimaryButton type="button" disabled={isResending} onClick={() => void resendVerificationEmail()}>
                {isResending ? "Mengirim..." : "Kirim Ulang Email Verifikasi"}
              </AuthPrimaryButton>
            ) : (
              <Link href={getLoginPath()}>
                <AuthPrimaryButton type="button" disabled={isLoading}>
                  {isLoading ? "Memverifikasi..." : "Masuk"}
                </AuthPrimaryButton>
              </Link>
            )}
          </div>

          {!isSuccess && !isLoading ? (
            <Link
              href="/register"
              className="mt-4 flex items-center justify-center gap-1.5 text-[15px] font-normal leading-5.5 text-[#c23513] hover:underline"
            >
              <ArrowLeftIcon />
              <span>Kembali ke register</span>
            </Link>
          ) : null}
        </div>
      </div>
    </main>
  );
}
