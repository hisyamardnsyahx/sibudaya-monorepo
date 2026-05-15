"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { authApi } from "@/app/lib/api";
import { DIY_PROVINCE, DIY_REGENCIES, getDiyDistrictById, getDiyRegencyById } from "@/app/lib/diy-wilayah";
import type { RegionItem, RegisterDto } from "@/app/lib/types";
import bankList from "@/list_banks.json";

// Icons
const CalendarIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/></svg>
);

const UploadIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
);

const ChevronRightIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="9 18 15 12 9 6"/></svg>
);

const ArrowRightIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
);

const ArrowLeftIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
);

function regionName(item: RegionItem) {
  return item.nama ?? item.name ?? item.id;
}

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    nama_lembaga: "",
    jenis_kesenian: "-",
    alamat: "",
    no_hp: "",
    email: "",
    nik_lembaga: "",
    masa_berlaku_sampai: "",
    nomor_rekening: "",
    nama_bank: "",
    nama_pemegang_rekening: "",
    kepala_nik_ktp: "",
    kepala_nama_depan: "",
    kepala_nama_belakang: "",
    password: "",
    confirm_password: "",
    provinsi: "34",
    kabupaten_kota: "",
    kecamatan: "",
    kelurahan_desa: "",
    kode_pos: "",
  });
  const [sertifikatFile, setSertifikatFile] = useState<File | null>(null);
  const [ktpFile, setKtpFile] = useState<File | null>(null);
  const [dateInputType, setDateInputType] = useState<"text" | "date">("text");
  const [submitting, setSubmitting] = useState(false);
  const [resendingVerification, setResendingVerification] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const InputClass = "w-full h-[46px] border border-gray-200 rounded-[8px] px-4 text-[14px] text-gray-700 placeholder-gray-400 focus:outline-none focus:border-[#c23513] focus:ring-1 focus:ring-[#c23513] bg-white transition-shadow";
  const DisabledSelectClass = "disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed";
  const bankOptions = useMemo(
    () =>
      bankList.data
        .filter((bank) => bank.is_active)
        .map((bank) => ({
          id: bank.id,
          label: bank.label,
        })),
    [],
  );
  const kabupatenList = DIY_REGENCIES;
  const kecamatanList = useMemo(
    () => getDiyRegencyById(form.kabupaten_kota)?.districts ?? [],
    [form.kabupaten_kota],
  );
  const kelurahanList = useMemo(
    () => getDiyDistrictById(form.kabupaten_kota, form.kecamatan)?.villages ?? [],
    [form.kabupaten_kota, form.kecamatan],
  );

  function updateField(name: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
    setError(null);
  }

  function handleFile(setter: (file: File | null) => void) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      setter(event.target.files?.[0] ?? null);
      setError(null);
    };
  }

  function isFilled(value: string) {
    return value.trim().length > 0;
  }

  function validateStep(currentStep: number) {
    if (currentStep === 1) {
      const requiredFields = [
        form.nama_lembaga,
        form.nik_lembaga,
        form.masa_berlaku_sampai,
        form.nomor_rekening,
        form.nama_pemegang_rekening,
        form.nama_bank,
        form.alamat,
        form.provinsi,
        form.kabupaten_kota,
        form.kecamatan,
        form.kelurahan_desa,
        form.kode_pos,
      ];

      if (requiredFields.some((value) => !isFilled(value)) || !sertifikatFile) {
        setError("Semua field Data Lembaga wajib diisi.");
        return false;
      }
    }

    if (currentStep === 2) {
      const requiredFields = [
        form.kepala_nama_depan,
        form.kepala_nama_belakang,
        form.kepala_nik_ktp,
      ];

      if (requiredFields.some((value) => !isFilled(value)) || !ktpFile) {
        setError("Semua field Data Kepala Lembaga wajib diisi.");
        return false;
      }
    }

    if (currentStep === 3) {
      const requiredFields = [
        form.email,
        form.no_hp,
        form.password,
        form.confirm_password,
      ];

      if (requiredFields.some((value) => !isFilled(value))) {
        setError("Semua field Informasi Akun wajib diisi.");
        return false;
      }

      if (form.password !== form.confirm_password) {
        setError("Password dan konfirmasi password tidak cocok.");
        return false;
      }
    }

    setError(null);
    return true;
  }

  function goToNextStep() {
    if (!validateStep(step)) {
      return;
    }

    if (step < 3) {
      setStep(step + 1);
      return;
    }

    void submitRegister();
  }

  async function submitRegister() {
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      return;
    }

    if (!sertifikatFile || !ktpFile) {
      setError("Sertifikat NIK dan foto KTP wajib diunggah.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const payload: RegisterDto = {
        ...form,
        sertifikat_file: sertifikatFile,
        kepala_file_ktp: ktpFile,
      };
      await authApi.register(payload);
      setVerificationEmail(form.email.trim());
    } catch (err) {
      const apiErr = err as { message?: string | string[] };
      setError(Array.isArray(apiErr.message) ? apiErr.message.join(", ") : apiErr.message ?? "Registrasi gagal. Periksa kembali data Anda.");
    } finally {
      setSubmitting(false);
    }
  }

  async function resendVerificationEmail() {
    if (!verificationEmail) return;

    setResendingVerification(true);
    setError(null);
    try {
      await authApi.resendVerificationEmail({ email: verificationEmail });
    } catch (err) {
      const apiErr = err as { message?: string | string[] };
      setError(Array.isArray(apiErr.message) ? apiErr.message.join(", ") : apiErr.message ?? "Gagal mengirim ulang email verifikasi.");
    } finally {
      setResendingVerification(false);
    }
  }

  if (verificationEmail) {
    return (
      <main className="flex min-h-screen bg-white font-sans">
        <div className="hidden lg:block w-[32%] max-w-[420px] min-w-[320px] relative overflow-hidden bg-white">
          <Image
            src="/figma/gambar tugu form.png"
            alt="Tugu Jogja"
            fill
            className="object-contain object-left-bottom"
            priority
          />
        </div>

        <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-10 lg:px-16 xl:px-24">
          <div className="w-full max-w-[520px] text-center">
            <h1 className="text-[22px] font-semibold leading-8 text-[#4A4B57]">
              Verifikasi email anda
            </h1>
            <p className="mt-1 text-[13px] leading-5 text-[#8B8D97]">
              Silahkan cek email terdaftar untuk memulai aktifasi akun
            </p>
            <p className="mt-5 text-[13px] leading-5 text-[#8B8D97]">
              Email tidak terkirim?{" "}
              <button
                type="button"
                onClick={resendVerificationEmail}
                disabled={resendingVerification}
                className="font-medium text-[#c23513] hover:underline disabled:cursor-not-allowed disabled:opacity-60"
              >
                {resendingVerification ? "Mengirim..." : "Kirim ulang email"}
              </button>
            </p>
            {error ? <p className="mt-3 text-[13px] font-medium text-[#c23513]">{error}</p> : null}
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="flex h-screen bg-white font-sans overflow-hidden">
      {/* Left Sidebar */}
      <div className="hidden lg:block w-[32%] max-w-[420px] min-w-[320px] relative overflow-hidden bg-white">
        <Image 
          src="/figma/gambar tugu form.png" 
          alt="Tugu Jogja" 
          fill
          className="object-contain object-left-bottom"
          priority
        />
      </div>

      {/* Right Content */}
      <div className="flex-1 flex flex-col py-8 px-6 sm:px-10 lg:px-16 xl:px-24 overflow-y-auto">
        <div className="w-full max-w-[680px] mx-auto my-auto flex flex-col justify-center min-h-full">
          {/* Stepper */}
          <div className="flex flex-wrap items-center justify-between mb-10">
            {/* Step 1 */}
            <div className="flex items-center gap-3">
              <div className={`w-[20px] h-[20px] rounded-full flex items-center justify-center shrink-0 ${step > 1 ? 'bg-[#c23513] text-white' : 'border-[2px] border-[#c23513] bg-white'}`}>
                {step > 1 ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                ) : (
                  <div className="w-2 h-2 rounded-full bg-[#c23513]" />
                )}
              </div>
              <span className={`text-[20px] font-medium ${step >= 1 ? 'text-[#4A4B57]' : 'text-gray-400'}`}>01</span>
              <div className="flex flex-col">
                <span className={`text-[13px] font-bold leading-none ${step >= 1 ? 'text-[#4A4B57]' : 'text-gray-400'}`}>Data Lembaga</span>
                <span className="text-[11px] text-gray-400 mt-0.5">Account Details</span>
              </div>
            </div>

            <div className={`flex-1 h-[2px] mx-4 lg:mx-6 max-w-[100px] ${step > 1 ? 'bg-[#c23513]' : 'bg-[#fadcd6]'}`} />

            {/* Step 2 */}
            <div className="flex items-center gap-3">
              <div className={`w-[20px] h-[20px] rounded-full flex items-center justify-center shrink-0 ${step > 2 ? 'bg-[#c23513] text-white' : step === 2 ? 'border-[2px] border-[#c23513] bg-white' : 'border-[2px] border-[#fadcd6]'}`}>
                {step > 2 ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                ) : step === 2 ? (
                  <div className="w-2 h-2 rounded-full bg-[#c23513]" />
                ) : null}
              </div>
              <span className={`text-[20px] font-medium ${step >= 2 ? 'text-[#4A4B57]' : 'text-gray-400'}`}>02</span>
              <div className="flex flex-col">
                <span className={`text-[13px] font-bold leading-none ${step >= 2 ? 'text-[#4A4B57]' : 'text-gray-400'}`}>Data Kepala Lembaga</span>
                <span className="text-[11px] text-gray-400 mt-0.5">Enter Information</span>
              </div>
            </div>

            <div className={`flex-1 h-[2px] mx-4 lg:mx-6 max-w-[100px] ${step > 2 ? 'bg-[#c23513]' : 'bg-[#fadcd6]'}`} />

            {/* Step 3 */}
            <div className="flex items-center gap-3">
              <div className={`w-[20px] h-[20px] rounded-full flex items-center justify-center shrink-0 ${step === 3 ? 'border-[2px] border-[#c23513] bg-white' : 'border-[2px] border-[#fadcd6]'}`}>
                {step === 3 && <div className="w-2 h-2 rounded-full bg-[#c23513]" />}
              </div>
              <span className={`text-[20px] font-medium ${step >= 3 ? 'text-[#4A4B57]' : 'text-gray-400'}`}>03</span>
              <div className="flex flex-col">
                <span className={`text-[13px] font-bold leading-none ${step >= 3 ? 'text-[#4A4B57]' : 'text-gray-400'}`}>Informasi Akun</span>
                <span className="text-[11px] text-gray-400 mt-0.5">Payment Details</span>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="w-full">
            <h1 className="text-[24px] font-semibold text-[#4A4B57] leading-tight mb-1.5">
              {step === 1 && "Account Information"}
              {step === 2 && "Data Kepala Lembaga"}
              {step === 3 && "Informasi Akun"}
            </h1>
            <p className="text-[#8B8D97] text-[14px] mb-8">Enter Your Account Details</p>

            <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
              {step === 1 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                  <input type="text" placeholder="Nama Lembaga" required className={InputClass} value={form.nama_lembaga} onChange={(e) => updateField("nama_lembaga", e.target.value)} />
                  <input type="text" placeholder="Nomor Induk Kebudayaan" required className={InputClass} value={form.nik_lembaga} onChange={(e) => updateField("nik_lembaga", e.target.value)} />
                  
                  <div className="relative">
                    <input
                      type={dateInputType}
                      placeholder="Tanggal Berlaku NIK"
                      required
                      className={InputClass}
                      value={form.masa_berlaku_sampai}
                      onFocus={() => setDateInputType("date")}
                      onBlur={() => {
                        if (!form.masa_berlaku_sampai) setDateInputType("text");
                      }}
                      onChange={(e) => updateField("masa_berlaku_sampai", e.target.value)}
                    />
                  </div>
                  
                  <label className="w-full h-[46px] bg-[#c23513] text-white rounded-[8px] flex cursor-pointer items-center justify-center gap-2 text-[14px] font-medium hover:bg-[#a62c10] transition-colors shadow-sm">
                    {sertifikatFile ? sertifikatFile.name : "Unggah Sertifikat NIK"}
                    <UploadIcon className="w-[18px] h-[18px]" />
                    <input type="file" required accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/*" className="hidden" onChange={handleFile(setSertifikatFile)} />
                  </label>

                  <input type="text" placeholder="Nomor Rekening" required className={InputClass} value={form.nomor_rekening} onChange={(e) => updateField("nomor_rekening", e.target.value)} />
                  <input type="text" placeholder="Nama Pemegang Rekening" required className={InputClass} value={form.nama_pemegang_rekening} onChange={(e) => updateField("nama_pemegang_rekening", e.target.value)} />
                  <div className="relative">
                    <select className={`${InputClass} appearance-none ${form.nama_bank ? "text-gray-700" : "text-gray-400"}`} required value={form.nama_bank} onChange={(e) => updateField("nama_bank", e.target.value)}>
                      <option value="" disabled>Nama Bank</option>
                      {bankOptions.map((bank) => <option key={bank.id} value={bank.label}>{bank.label}</option>)}
                    </select>
                    <ChevronRightIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400 pointer-events-none" />
                  </div>

                  <input type="text" placeholder="Alamat Lengkap Lembaga Budaya" required className={InputClass} value={form.alamat} onChange={(e) => updateField("alamat", e.target.value)} />
                  
                  <div className="relative">
                    <select className={`${InputClass} ${DisabledSelectClass} appearance-none text-gray-700`} required value={form.provinsi} disabled>
                      <option value={DIY_PROVINCE.id}>{regionName(DIY_PROVINCE)}</option>
                    </select>
                    <ChevronRightIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400 pointer-events-none" />
                  </div>

                  <div className="relative">
                    <select className={`${InputClass} ${DisabledSelectClass} appearance-none ${form.kabupaten_kota ? "text-gray-700" : "text-gray-400"}`} required value={form.kabupaten_kota} disabled={!form.provinsi} onChange={(e) => {
                      updateField("kabupaten_kota", e.target.value);
                      updateField("kecamatan", "");
                      updateField("kelurahan_desa", "");
                    }}>
                      <option value="" disabled>Kabupaten/Kota</option>
                      {kabupatenList.map((item) => <option key={item.id} value={item.id}>{regionName(item)}</option>)}
                    </select>
                    <ChevronRightIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400 pointer-events-none" />
                  </div>

                  <div className="relative">
                    <select className={`${InputClass} ${DisabledSelectClass} appearance-none ${form.kecamatan ? "text-gray-700" : "text-gray-400"}`} required value={form.kecamatan} disabled={!form.kabupaten_kota} onChange={(e) => {
                      updateField("kecamatan", e.target.value);
                      updateField("kelurahan_desa", "");
                    }}>
                      <option value="" disabled>Kecamatan</option>
                      {kecamatanList.map((item) => <option key={item.id} value={item.id}>{regionName(item)}</option>)}
                    </select>
                    <ChevronRightIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400 pointer-events-none" />
                  </div>

                  <div className="relative">
                    <select className={`${InputClass} ${DisabledSelectClass} appearance-none ${form.kelurahan_desa ? "text-gray-700" : "text-gray-400"}`} required value={form.kelurahan_desa} disabled={!form.kecamatan} onChange={(e) => updateField("kelurahan_desa", e.target.value)}>
                      <option value="" disabled>Kelurahan/Desa</option>
                      {kelurahanList.map((item) => <option key={item.id} value={item.id}>{regionName(item)}</option>)}
                    </select>
                    <ChevronRightIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400 pointer-events-none" />
                  </div>

                  <input type="text" placeholder="Kode Pos" required className={InputClass} value={form.kode_pos} onChange={(e) => updateField("kode_pos", e.target.value)} />
                </div>
              )}

              {step === 2 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                  <input type="text" placeholder="Nama Depan" required className={InputClass} value={form.kepala_nama_depan} onChange={(e) => updateField("kepala_nama_depan", e.target.value)} />
                  <input type="text" placeholder="Nama Belakang" required className={InputClass} value={form.kepala_nama_belakang} onChange={(e) => updateField("kepala_nama_belakang", e.target.value)} />
                  
                  <input type="text" placeholder="NIK KTP" required className={InputClass} value={form.kepala_nik_ktp} onChange={(e) => updateField("kepala_nik_ktp", e.target.value)} />
                  
                  <label className="w-full h-[46px] bg-[#c23513] text-white rounded-[8px] flex cursor-pointer items-center justify-center gap-2 text-[14px] font-medium hover:bg-[#a62c10] transition-colors shadow-sm">
                    {ktpFile ? ktpFile.name : "Unggah Foto KTP"}
                    <UploadIcon className="w-[18px] h-[18px]" />
                    <input type="file" required accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/*" className="hidden" onChange={handleFile(setKtpFile)} />
                  </label>
                </div>
              )}

              {step === 3 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                  <input type="email" placeholder="Email Aktif" required className={InputClass} value={form.email} onChange={(e) => updateField("email", e.target.value)} />
                  <input type="tel" placeholder="Nomor Hp. Aktif" required className={InputClass} value={form.no_hp} onChange={(e) => updateField("no_hp", e.target.value)} />
                  
                  <input type="password" placeholder="Password" required className={InputClass} value={form.password} onChange={(e) => updateField("password", e.target.value)} />
                  <input type="password" placeholder="Konfirmasi Password" required className={InputClass} value={form.confirm_password} onChange={(e) => updateField("confirm_password", e.target.value)} />
                </div>
              )}

              {error ? <p className="text-[13px] font-medium text-[#c23513]">{error}</p> : null}

              <div className="flex justify-between items-center pt-8">
                <button 
                  type="button" 
                  onClick={() => step > 1 ? setStep(step - 1) : router.back()} 
                  className="px-6 h-[44px] border border-gray-200 rounded-[8px] text-gray-500 text-[14px] font-medium flex items-center gap-2 hover:bg-gray-50 transition-colors"
                >
                  <ArrowLeftIcon className="w-4 h-4" />
                  Kembali
                </button>
                
                <button 
                  type="button" 
                  onClick={goToNextStep}
                  disabled={submitting}
                  className="px-8 h-[44px] bg-[#c23513] text-white rounded-[8px] text-[14px] font-medium flex items-center gap-2 hover:bg-[#a62c10] transition-colors shadow-sm"
                >
                  {step === 3 ? (submitting ? "Mendaftar..." : "Daftar") : "Selanjutnya"}
                  {step !== 3 && <ArrowRightIcon className="w-4 h-4" />}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
