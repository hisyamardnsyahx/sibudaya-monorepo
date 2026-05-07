"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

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

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);

  const InputClass = "w-full h-[46px] border border-gray-200 rounded-[8px] px-4 text-[14px] text-gray-700 placeholder-gray-400 focus:outline-none focus:border-[#c23513] focus:ring-1 focus:ring-[#c23513] bg-white transition-shadow";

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
                  <input type="text" placeholder="Nama Lembaga" className={InputClass} />
                  <input type="text" placeholder="Nomor Induk Kebudayaan" className={InputClass} />
                  
                  <div className="relative">
                    <input type="text" placeholder="Tanggal Berlaku NIK" className={InputClass} />
                    <CalendarIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400 pointer-events-none" />
                  </div>
                  
                  <button type="button" className="w-full h-[46px] bg-[#c23513] text-white rounded-[8px] flex items-center justify-center gap-2 text-[14px] font-medium hover:bg-[#a62c10] transition-colors shadow-sm">
                    Unggah Sertifikat NIK
                    <UploadIcon className="w-[18px] h-[18px]" />
                  </button>

                  <input type="text" placeholder="Nomor Rekening" className={InputClass} />
                  <input type="text" placeholder="Nama Pemegang Rekening" className={InputClass} />

                  <input type="text" placeholder="Alamat Lengkap Lembaga Budaya" className={InputClass} />
                  
                  <div className="relative">
                    <select className={`${InputClass} appearance-none text-gray-400`} defaultValue="">
                      <option value="" disabled>Provinsi</option>
                    </select>
                    <ChevronRightIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400 pointer-events-none" />
                  </div>

                  <div className="relative">
                    <select className={`${InputClass} appearance-none text-gray-400`} defaultValue="">
                      <option value="" disabled>Kabupaten/Kota</option>
                    </select>
                    <ChevronRightIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400 pointer-events-none" />
                  </div>

                  <div className="relative">
                    <select className={`${InputClass} appearance-none text-gray-400`} defaultValue="">
                      <option value="" disabled>Kecamatan</option>
                    </select>
                    <ChevronRightIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400 pointer-events-none" />
                  </div>

                  <div className="relative">
                    <select className={`${InputClass} appearance-none text-gray-400`} defaultValue="">
                      <option value="" disabled>Kelurahan/Desa</option>
                    </select>
                    <ChevronRightIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400 pointer-events-none" />
                  </div>

                  <input type="text" placeholder="Kode Pos" className={InputClass} />
                </div>
              )}

              {step === 2 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                  <input type="text" placeholder="Nama Depan" className={InputClass} />
                  <input type="text" placeholder="Nama Belakang" className={InputClass} />
                  
                  <input type="text" placeholder="NIK" className={InputClass} />
                  
                  <button type="button" className="w-full h-[46px] bg-[#c23513] text-white rounded-[8px] flex items-center justify-center gap-2 text-[14px] font-medium hover:bg-[#a62c10] transition-colors shadow-sm">
                    Unggah Foto KTP
                    <UploadIcon className="w-[18px] h-[18px]" />
                  </button>
                </div>
              )}

              {step === 3 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                  <input type="email" placeholder="Email Aktif" className={InputClass} />
                  <input type="tel" placeholder="Nomor Hp. Aktif" className={InputClass} />
                  
                  <input type="password" placeholder="Password" className={InputClass} />
                  <input type="password" placeholder="Konfirmasi Password" className={InputClass} />
                </div>
              )}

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
                  onClick={() => {
                    if (step < 3) setStep(step + 1);
                    else {
                      // Handle register submit
                      console.log("Submit Register");
                    }
                  }}
                  className="px-8 h-[44px] bg-[#c23513] text-white rounded-[8px] text-[14px] font-medium flex items-center gap-2 hover:bg-[#a62c10] transition-colors shadow-sm"
                >
                  {step === 3 ? "Daftar" : "Selanjutnya"}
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
