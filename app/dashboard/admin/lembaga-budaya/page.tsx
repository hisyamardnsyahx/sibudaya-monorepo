"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";

// Icons
function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19Z" stroke="rgba(38,43,67,0.4)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M21 21L16.65 16.65" stroke="rgba(38,43,67,0.4)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function SortAZIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 6L9 6" stroke="#c23513" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M3 12L15 12" stroke="#c23513" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M3 18L21 18" stroke="#c23513" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M16 4L20 8M20 4L16 8" stroke="#c23513" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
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

function SortArrowsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M7 16V4M7 4L3 8M7 4L11 8M17 8V20M17 20L21 16M17 20L13 16" stroke="#c23513" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function CameraIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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

function PdfIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z" fill="#c23513"/>
      <path d="M14 2V8H20" fill="#e65a3d"/>
      <text x="6" y="17" fill="white" fontSize="7" fontWeight="bold" fontFamily="sans-serif">PDF</text>
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M16 2V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M8 2V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M3 10H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function DocumentListIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M16 13H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M16 17H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M10 9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function BoxIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M21 16V8C20.9996 7.64927 20.9071 7.30654 20.7315 7.00116C20.556 6.69579 20.3027 6.43684 20 6.25L13 2.25C12.693 2.08381 12.3503 1.99615 12 1.99615C11.6497 1.99615 11.307 2.08381 11 2.25L4 6.25C3.69726 6.43684 3.44398 6.69579 3.26846 7.00116C3.09294 7.30654 3.00036 7.64927 3 8V16C3.00036 16.3507 3.09294 16.6935 3.26846 16.9988C3.44398 17.3042 3.69726 17.5632 4 17.75L11 21.75C11.307 21.9162 11.6497 22.0038 12 22.0038C12.3503 22.0038 12.693 21.9162 13 21.75L20 17.75C20.3027 17.5632 20.556 17.3042 20.7315 16.9988C20.9071 16.6935 20.9996 16.3507 21 16Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M3.27002 6.96002L12 12.0001L20.73 6.96002" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M12 22.08V12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="24" height="24" rx="12" fill="#e8f5e9"/>
      <path d="M16.5 8L10 14.5L7.5 12" stroke="#4caf50" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function CrossCircleIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="24" height="24" rx="12" fill="#ffebee"/>
      <path d="M15 9L9 15M9 9L15 15" stroke="#f44336" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function StarCircleIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="32" height="32" rx="16" fill="#fbe9e7"/>
      <path d="M16 10L17.854 13.757L22 14.36L19 17.284L19.708 21.414L16 19.463L12.292 21.414L13 17.284L10 14.36L14.146 13.757L16 10Z" stroke="#ff5722" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function BoxCircleIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="32" height="32" rx="16" fill="#e3f2fd"/>
      <path d="M21 17V12C21 11.4477 20.5523 11 20 11H12C11.4477 11 11 11.4477 11 12V17C11 17.5523 11.4477 18 12 18H20C20.5523 18 21 17.5523 21 17Z" stroke="#03a9f4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M14 14L16 15L18 14" stroke="#03a9f4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M7 17L17 7M17 7H7M17 7V17" stroke="#c23513" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function FilterLinesIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 6H20M7 12H17M10 18H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

const dummyRiwayatData = [
  { id: 1, name: "Sanggar Tribhuwana", date: "14 Januari 2026", status: "Selesai", paket: "Pembinaan" },
  { id: 2, name: "Sanggar Tribhuwana", date: "14 Januari 2026", status: "Ditolak", paket: "Paket A" },
  { id: 3, name: "Sanggar Tribhuwana", date: "14 Januari 2026", status: "Selesai", paket: "Paket B" },
  { id: 4, name: "Sanggar Tribhuwana", date: "14 Januari 2026", status: "Selesai", paket: "Paket B" },
];

const dummyLembagaData = [
  { id: 1, initials: "GS", name: "Sanggar Lorem Ipsum", nik: "012923826428462930", lokasi: "Ngaglik", pengajuan: 23, status: "Aktif", email: "ghanibahri@gmail.com", phone: "085697288327" },
  { id: 2, initials: "GR", name: "Sanggar Dolor Sit", nik: "012923826428462931", lokasi: "Sleman", pengajuan: 15, status: "Aktif" },
  { id: 3, initials: "GT", name: "Sanggar Amet Consectetur", nik: "012923826428462932", lokasi: "Bantul", pengajuan: 10, status: "Non-Aktif" },
  { id: 4, initials: "GU", name: "Sanggar Adipiscing Elit", nik: "012923826428462933", lokasi: "Yogyakarta", pengajuan: 20, status: "Aktif" },
  { id: 5, initials: "GV", name: "Sanggar Integer Nec", nik: "012923826428462934", lokasi: "Gamping", pengajuan: 8, status: "Aktif" },
  { id: 6, initials: "GW", name: "Sanggar Suspendisse Potenti", nik: "012923826428462935", lokasi: "Ringroad", pengajuan: 12, status: "Aktif" },
  { id: 7, initials: "GX", name: "Sanggar Donec Viverra", nik: "012923826428462936", lokasi: "Caturtunggal", pengajuan: 30, status: "Non-Aktif" },
  { id: 8, initials: "GY", name: "Sanggar Morbi Porttitor", nik: "012923826428462937", lokasi: "Kota Yogyakarta", pengajuan: 22, status: "Aktif" },
  { id: 9, initials: "GZ", name: "Sanggar Ut Posuere", nik: "012923826428462938", lokasi: "Bantul Utara", pengajuan: 16, status: "Aktif" },
  { id: 10, initials: "HA", name: "Sanggar Vivamus Amet", nik: "012923826428462939", lokasi: "Panggungharjo", pengajuan: 5, status: "Aktif" },
  { id: 11, initials: "HB", name: "Sanggar Praesent Molestie", nik: "012923826428462940", lokasi: "Godean", pengajuan: 9, status: "Non-Aktif" },
];

export default function LembagaBudayaPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showDetailView, setShowDetailView] = useState(false);
  const [selectedLembaga, setSelectedLembaga] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("informasi");
  const [resetForm, setResetForm] = useState({ newPassword: "", confirmNewPassword: "" });
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const openDetailView = (lembaga: any) => {
    setSelectedLembaga(lembaga);
    setActiveTab("informasi");
    setShowDetailView(true);
  };

  return (
    <section className="h-full overflow-y-auto px-4 py-6 sm:px-6">
      <div className="mx-auto w-full max-w-237.5 pb-10 pt-6 lg:pt-7">
        
        {!showDetailView && (
          <>
            {/* Page Header */}
            <div className="flex flex-col gap-4 mb-8">
              <h1 className="text-[28px] font-bold leading-10.5 text-[rgba(38,43,67,0.9)]">
                Lembaga Budaya
              </h1>
              <p className="text-[13px] leading-5 text-[rgba(38,43,67,0.9)]">
                Pantau perkembangan pengajuan fasilitasi pentas dan sarana prasarana yang telah diajukan.
              </p>
            </div>

            {/* Content Card */}
            <div className="rounded-[10px] bg-white shadow-[0_4px_14px_0_rgba(38,43,67,0.16)] overflow-hidden">
              
              {/* Search & Toolbar */}
              <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex h-12 w-full items-center gap-2.5 rounded-lg border-2 border-[#c23513] px-4 sm:max-w-[400px]">
                  <SearchIcon />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari bedasarkan nama/NIK"
                    className="flex-1 bg-transparent text-[15px] leading-6 text-[rgba(38,43,67,0.9)] outline-none placeholder:text-[rgba(38,43,67,0.4)]"
                  />
                </div>
                
                <button className="flex h-12 items-center justify-center gap-2.5 rounded-lg border border-[#c23513] px-5 transition-colors hover:bg-[rgba(194,53,19,0.04)]">
                  <SortArrowsIcon />
                  <span className="text-[15px] font-medium leading-6 text-[#c23513]">A-Z</span>
                </button>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <div className="min-w-237.5">
                  {/* Header */}
                  <div className="flex h-12 border-b border-[rgba(38,43,67,0.12)] bg-[#f5f5f7]">
                    <div className="flex items-center p-5 w-[320px]">
                      <p className="flex-1 text-[13px] font-medium uppercase leading-6 tracking-[0.2px] text-[rgba(38,43,67,0.9)]">NAMA LEMBAGA</p>
                      <div className="h-3.5 w-0.5 bg-[rgba(38,43,67,0.12)]" />
                    </div>
                    <div className="flex items-center p-5 flex-1 min-w-0">
                      <p className="flex-1 text-center text-[13px] font-medium uppercase leading-6 tracking-[0.2px] text-[rgba(38,43,67,0.9)]">LOKASI</p>
                      <div className="h-3.5 w-0.5 bg-[rgba(38,43,67,0.12)]" />
                    </div>
                    <div className="flex items-center p-5 w-[200px]">
                      <p className="flex-1 text-center text-[13px] font-medium uppercase leading-6 tracking-[0.2px] text-[rgba(38,43,67,0.9)]">TOTAL PENGAJUAN</p>
                      <div className="h-3.5 w-0.5 bg-[rgba(38,43,67,0.12)]" />
                    </div>
                    <div className="flex items-center p-5 w-[160px]">
                      <p className="flex-1 text-center text-[13px] font-medium uppercase leading-6 tracking-[0.2px] text-[rgba(38,43,67,0.9)]">STATUS</p>
                      <div className="h-3.5 w-0.5 bg-[rgba(38,43,67,0.12)]" />
                    </div>
                    <div className="flex items-center p-5 w-[160px]">
                      <p className="flex-1 text-center text-[13px] font-medium uppercase leading-6 tracking-[0.2px] text-[rgba(38,43,67,0.9)]">ACTION</p>
                    </div>
                  </div>

                  {/* Rows */}
                  {dummyLembagaData.map((row, index) => (
                    <div key={row.id} className={`flex h-[72px] items-center ${index < dummyLembagaData.length - 1 ? 'border-b border-[rgba(38,43,67,0.12)]' : ''}`}>
                      
                      {/* Nama Lembaga Column */}
                      <div className="flex items-center w-[320px] px-5 gap-4">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[rgba(194,53,19,0.16)] text-[15px] font-semibold text-[#c23513]">
                          {row.initials}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <p className="truncate text-[15px] font-medium leading-5.5 text-[rgba(38,43,67,0.9)]">{row.name}</p>
                          <p className="truncate text-[13px] leading-5 text-[rgba(38,43,67,0.4)]">{row.nik}</p>
                        </div>
                      </div>

                      {/* Lokasi Column */}
                      <div className="flex-1 min-w-0 px-5">
                        <p className="text-center text-[15px] font-medium leading-5.5 text-[rgba(38,43,67,0.7)]">{row.lokasi}</p>
                      </div>

                      {/* Total Pengajuan Column */}
                      <div className="w-[200px] px-5">
                        <p className="text-center text-[15px] font-medium leading-5.5 text-[rgba(38,43,67,0.7)]">{row.pengajuan} Pengajuan</p>
                      </div>

                      {/* Status Column */}
                      <div className="w-[160px] px-5 flex justify-center">
                        {row.status === "Aktif" ? (
                          <span className="inline-flex items-center justify-center whitespace-nowrap rounded-full bg-[#72e128] px-[18px] py-[4px] text-[13px] font-medium text-white shadow-sm">
                            Aktif
                          </span>
                        ) : (
                          <span className="inline-flex items-center justify-center whitespace-nowrap rounded-full bg-[#ff4d49] px-[18px] py-[4px] text-[13px] font-medium text-white shadow-sm">
                            Non-Aktif
                          </span>
                        )}
                      </div>

                      {/* Action Column */}
                      <div className="w-[160px] px-5 flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => openDetailView(row)}
                          className="flex items-center justify-center gap-1.5 rounded-md bg-[#fdb528] px-3 py-1.5 text-white transition-colors hover:bg-[#e09b1a]"
                        >
                          <PencilIcon />
                          <span className="text-[13px] font-medium">Detail</span>
                        </button>
                        <button className="flex items-center justify-center rounded-md bg-[#ff4d49] p-1.5 text-white transition-colors hover:bg-[#d93c39]">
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

        {showDetailView && selectedLembaga && (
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
                  {/* Photo Container */}
                  <div className="relative">
                    <div className="flex size-24 shrink-0 items-center justify-center rounded-2xl bg-[#dce3fc] text-[32px] font-bold text-[#c23513] overflow-hidden">
                       {selectedLembaga.initials}
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <h2 className="text-[26px] font-semibold leading-8 text-[rgba(38,43,67,0.9)]">
                      {selectedLembaga.name}
                    </h2>
                    <div className="flex items-center gap-6 text-[15px] text-[rgba(38,43,67,0.7)]">
                      <p>
                        <span className="font-medium text-[rgba(38,43,67,0.9)]">NIK Lembaga:</span> {selectedLembaga.nik}
                      </p>
                      <p>
                        <span className="font-medium text-[rgba(38,43,67,0.9)]">Email:</span> {selectedLembaga.email || "ghanibahri@gmail.com"}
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
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => setActiveTab("informasi")}
                className={`flex items-center gap-2 rounded-lg border px-5 py-2.5 text-[14px] font-medium transition-colors ${
                  activeTab === "informasi"
                    ? "border-[#c23513] bg-[#c23513] text-white"
                    : "border-[#c23513] bg-white text-[#c23513] hover:bg-[rgba(194,53,19,0.04)]"
                }`}
              >
                <UserProfileIcon /> Informasi Akun
              </button>
              <button
                onClick={() => setActiveTab("keamanan")}
                className={`flex items-center gap-2 rounded-lg border px-5 py-2.5 text-[14px] font-medium transition-colors ${
                  activeTab === "keamanan"
                    ? "border-[#c23513] bg-[#c23513] text-white"
                    : "border-[#c23513] bg-white text-[#c23513] hover:bg-[rgba(194,53,19,0.04)]"
                }`}
              >
                <LockIcon /> Keamanan Akun
              </button>
              <button
                onClick={() => setActiveTab("pentas")}
                className={`flex items-center gap-2 rounded-lg border px-5 py-2.5 text-[14px] font-medium transition-colors ${
                  activeTab === "pentas"
                    ? "border-[#c23513] bg-[#c23513] text-white"
                    : "border-[#c23513] bg-white text-[#c23513] hover:bg-[rgba(194,53,19,0.04)]"
                }`}
              >
                <DocumentListIcon /> Riwayat Pengajuan Pentas
              </button>
              <button
                onClick={() => setActiveTab("hibah")}
                className={`flex items-center gap-2 rounded-lg border px-5 py-2.5 text-[14px] font-medium transition-colors ${
                  activeTab === "hibah"
                    ? "border-[#c23513] bg-[#c23513] text-white"
                    : "border-[#c23513] bg-white text-[#c23513] hover:bg-[rgba(194,53,19,0.04)]"
                }`}
              >
                <BoxIcon /> Riwayat Pengajuan Hibah
              </button>
            </div>

            {/* Tab Content */}
            {activeTab === "informasi" && (
              <section className="rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-8 shadow-[0_4px_18px_rgba(38,43,67,0.08)]">
                
                <p className="text-[13px] font-medium text-[rgba(38,43,67,0.4)] mb-4">Data Lembaga</p>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 mb-8">
                  <div className="relative">
                    <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
                      Nama Lembaga
                    </label>
                    <input
                      type="text"
                      defaultValue={selectedLembaga.name}
                      className="h-[52px] w-full rounded-lg border border-[rgba(38,43,67,0.16)] bg-transparent px-4 text-[15px] text-[rgba(38,43,67,0.9)] outline-none focus:border-[#c23513]"
                    />
                  </div>
                  <div className="relative">
                    <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
                      NIK Lembaga
                    </label>
                    <input
                      type="text"
                      defaultValue={selectedLembaga.nik}
                      className="h-[52px] w-full rounded-lg border border-[rgba(38,43,67,0.16)] bg-transparent px-4 text-[15px] text-[rgba(38,43,67,0.9)] outline-none focus:border-[#c23513]"
                    />
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="relative flex-1">
                      <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
                        Sertifikat NIK
                      </label>
                      <div className="flex h-[52px] w-full items-center rounded-lg border border-[rgba(38,43,67,0.16)] px-4">
                        <div className="flex items-center gap-2 rounded bg-[#f4f5f8] px-3 py-1.5 cursor-pointer hover:bg-[#e4e5e8] transition-colors">
                          <PdfIcon />
                          <span className="text-[13px] font-medium text-[rgba(38,43,67,0.9)]">Sertifikat NIK.pdf</span>
                        </div>
                      </div>
                    </div>
                    <button type="button" className="rounded-lg bg-[#c23513] px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#a62c10] whitespace-nowrap">
                      Upload Ulang
                    </button>
                  </div>

                  <div className="relative">
                    <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
                      Tanggal Berlaku
                    </label>
                    <div className="flex h-[52px] w-full items-center justify-between rounded-lg border border-[rgba(38,43,67,0.16)] px-4 cursor-pointer">
                      <span className="text-[15px] text-[rgba(38,43,67,0.9)]">17/10/2029</span>
                      <span className="text-[rgba(38,43,67,0.4)]"><CalendarIcon /></span>
                    </div>
                  </div>
                </div>

                <p className="text-[13px] font-medium text-[rgba(38,43,67,0.4)] mb-4 mt-8">Data Kepala Lembaga</p>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 mb-8">
                  <div className="relative">
                    <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
                      Nama Depan
                    </label>
                    <input type="text" defaultValue="Ghani" className="h-[52px] w-full rounded-lg border border-[rgba(38,43,67,0.16)] bg-transparent px-4 text-[15px] text-[rgba(38,43,67,0.9)] outline-none focus:border-[#c23513]" />
                  </div>
                  <div className="relative">
                    <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
                      Nama Belakang
                    </label>
                    <input type="text" defaultValue="Bahri" className="h-[52px] w-full rounded-lg border border-[rgba(38,43,67,0.16)] bg-transparent px-4 text-[15px] text-[rgba(38,43,67,0.9)] outline-none focus:border-[#c23513]" />
                  </div>
                  <div className="relative">
                    <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
                      NIK
                    </label>
                    <input type="text" defaultValue="011091091199910" className="h-[52px] w-full rounded-lg border border-[rgba(38,43,67,0.16)] bg-transparent px-4 text-[15px] text-[rgba(38,43,67,0.9)] outline-none focus:border-[#c23513]" />
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="relative flex-1">
                      <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
                        Foto KTP
                      </label>
                      <div className="flex h-[52px] w-full items-center rounded-lg border border-[rgba(38,43,67,0.16)] px-4">
                        <div className="flex items-center gap-2 rounded bg-[#f4f5f8] px-3 py-1.5 cursor-pointer hover:bg-[#e4e5e8] transition-colors">
                          <PdfIcon />
                          <span className="text-[13px] font-medium text-[rgba(38,43,67,0.9)]">Foto KTP.pdf</span>
                        </div>
                      </div>
                    </div>
                    <button type="button" className="rounded-lg bg-[#c23513] px-4 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#a62c10] whitespace-nowrap">
                      Upload Ulang
                    </button>
                  </div>
                </div>

                <p className="text-[13px] font-medium text-[rgba(38,43,67,0.4)] mb-4 mt-8">Informasi Akun</p>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 mb-6">
                  <div className="relative">
                    <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
                      Email
                    </label>
                    <input type="email" defaultValue={selectedLembaga.email || "ghanibahri@gmail.com"} className="h-[52px] w-full rounded-lg border border-[rgba(38,43,67,0.16)] bg-transparent px-4 text-[15px] text-[rgba(38,43,67,0.9)] outline-none focus:border-[#c23513]" />
                  </div>
                  <div className="relative">
                    <label className="absolute -top-2.5 left-3 bg-white px-1 text-[13px] font-medium text-[rgba(38,43,67,0.4)]">
                      Nomor Hp.
                    </label>
                    <input type="text" defaultValue={selectedLembaga.phone || "085697288327"} className="h-[52px] w-full rounded-lg border border-[rgba(38,43,67,0.16)] bg-transparent px-4 text-[15px] text-[rgba(38,43,67,0.9)] outline-none focus:border-[#c23513]" />
                  </div>
                </div>

                <div className="flex justify-end pt-4 gap-3">
                  <button type="button" className="rounded-lg bg-[#ffebee] px-6 py-2.5 text-[14px] font-medium text-[#ff4d49] transition-colors hover:bg-[#ffcdd2]">
                    Batal
                  </button>
                  <button type="button" className="rounded-lg bg-[#c23513] px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#a62c10]">
                    Simpan Perubahan
                  </button>
                </div>
              </section>
            )}

            {activeTab === "keamanan" && (
              <div className="flex flex-col gap-4">
                <section className="rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-8 shadow-[0_4px_18px_rgba(38,43,67,0.08)]">
                  <h3 className="text-[16px] font-semibold text-[rgba(38,43,67,0.9)] mb-6">Change Password</h3>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 mb-6">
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
                  <div className="text-[14px] text-[#6d788d] mb-8">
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
                  <div className="flex justify-start gap-3">
                    <button className="rounded-lg bg-[#c23513] px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#a62c10]">
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setResetForm({ newPassword: "", confirmNewPassword: "" })}
                      className="rounded-lg border border-[rgba(38,43,67,0.2)] bg-white px-6 py-2.5 text-[14px] font-medium text-[rgba(38,43,67,0.7)] transition-colors hover:bg-[rgba(38,43,67,0.04)]"
                    >
                      Reset
                    </button>
                  </div>
                </section>
                <section className="rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-8 shadow-[0_4px_18px_rgba(38,43,67,0.08)]">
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

            {(activeTab === "pentas" || activeTab === "hibah") && (
              <div className="flex flex-col gap-4">
                {/* Top Summary Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-6 shadow-[0_4px_18px_rgba(38,43,67,0.08)]">
                    <div className="flex items-center gap-4 mb-2">
                      <CheckCircleIcon />
                      <span className="text-[28px] font-bold text-[rgba(38,43,67,0.9)]">3</span>
                    </div>
                    <p className="text-[13px] font-medium text-[rgba(38,43,67,0.7)]">Pengajuan Disetujui</p>
                  </div>
                  <div className="flex flex-col rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-6 shadow-[0_4px_18px_rgba(38,43,67,0.08)]">
                    <div className="flex items-center gap-4 mb-2">
                      <CrossCircleIcon />
                      <span className="text-[28px] font-bold text-[rgba(38,43,67,0.9)]">2</span>
                    </div>
                    <p className="text-[13px] font-medium text-[rgba(38,43,67,0.7)]">Pengajuan Ditolak</p>
                  </div>
                </div>

                {/* Paket Disetujui Summary */}
                <div className="flex flex-col rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white p-6 shadow-[0_4px_18px_rgba(38,43,67,0.08)]">
                  <h3 className="mb-6 text-[15px] font-semibold text-[rgba(38,43,67,0.9)]">Paket yang Disetujui</h3>
                  <div className="flex flex-wrap items-center gap-8">
                    <div className="flex items-center gap-4">
                      <StarCircleIcon />
                      <div className="flex flex-col">
                        <p className="text-[14px] font-medium text-[rgba(38,43,67,0.9)]">Pembinaan</p>
                        <p className="text-[13px] text-[rgba(38,43,67,0.5)]">1 Paket</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <StarCircleIcon />
                      <div className="flex flex-col">
                        <p className="text-[14px] font-medium text-[rgba(38,43,67,0.9)]">Paket A</p>
                        <p className="text-[13px] text-[rgba(38,43,67,0.5)]">0 Paket</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <BoxCircleIcon />
                      <div className="flex flex-col">
                        <p className="text-[14px] font-medium text-[rgba(38,43,67,0.9)]">Paket B</p>
                        <p className="text-[13px] text-[rgba(38,43,67,0.5)]">2 Paket</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <BoxCircleIcon />
                      <div className="flex flex-col">
                        <p className="text-[14px] font-medium text-[rgba(38,43,67,0.9)]">Paket C</p>
                        <p className="text-[13px] text-[rgba(38,43,67,0.5)]">0 Paket</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <BoxCircleIcon />
                      <div className="flex flex-col">
                        <p className="text-[14px] font-medium text-[rgba(38,43,67,0.9)]">Paket D</p>
                        <p className="text-[13px] text-[rgba(38,43,67,0.5)]">0 Paket</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Data Table Block */}
                <div className="rounded-2xl border border-[rgba(38,43,67,0.12)] bg-white shadow-[0_4px_18px_rgba(38,43,67,0.08)] overflow-hidden">
                  <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between border-b border-[rgba(38,43,67,0.12)]">
                    <div className="flex h-11 w-full items-center gap-2.5 rounded-lg border border-[rgba(38,43,67,0.2)] px-4 sm:max-w-[400px]">
                      <SearchIcon />
                      <input
                        type="text"
                        placeholder="Cari bedasarkan nama"
                        className="flex-1 bg-transparent text-[14px] text-[rgba(38,43,67,0.9)] outline-none placeholder:text-[rgba(38,43,67,0.4)]"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <button className="flex h-11 items-center justify-center gap-2 rounded-lg border border-[#c23513] px-5 transition-colors hover:bg-[rgba(194,53,19,0.04)]">
                        <span className="text-[14px] font-medium text-[#c23513]">Terbaru</span>
                        <SortArrowsIcon />
                      </button>
                      <button className="flex h-11 items-center justify-center gap-2 rounded-lg bg-[#c23513] px-5 transition-colors hover:bg-[#a62c10]">
                        <span className="text-[14px] font-medium text-white">Filter</span>
                        <span className="text-white"><FilterLinesIcon /></span>
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <div className="min-w-237.5">
                      <div className="flex h-12 border-b border-[rgba(38,43,67,0.12)] bg-[#f5f5f7]">
                        <div className="flex items-center px-5 py-3 w-[260px]">
                          <p className="text-[12px] font-semibold uppercase tracking-[0.5px] text-[rgba(38,43,67,0.5)]">NAMA KEGIATAN</p>
                        </div>
                        <div className="flex items-center px-5 py-3 w-[200px]">
                          <p className="text-[12px] font-semibold uppercase tracking-[0.5px] text-[rgba(38,43,67,0.5)]">TANGGAL PENGAJUAN</p>
                        </div>
                        <div className="flex items-center px-5 py-3 w-[160px]">
                          <p className="text-[12px] font-semibold uppercase tracking-[0.5px] text-[rgba(38,43,67,0.5)]">STATUS</p>
                        </div>
                        <div className="flex items-center px-5 py-3 w-[200px]">
                          <p className="text-[12px] font-semibold uppercase tracking-[0.5px] text-[rgba(38,43,67,0.5)]">PAKET DISETUJUI</p>
                        </div>
                        <div className="flex items-center px-5 py-3 flex-1 justify-end pr-8">
                          <p className="text-[12px] font-semibold uppercase tracking-[0.5px] text-[rgba(38,43,67,0.5)]">DETAIL</p>
                        </div>
                      </div>

                      {dummyRiwayatData.map((row, index) => (
                        <div key={row.id} className={`flex h-[60px] items-center ${index < dummyRiwayatData.length - 1 ? 'border-b border-[rgba(38,43,67,0.08)]' : ''}`}>
                          <div className="w-[260px] px-5">
                            <p className="text-[14px] font-semibold text-[rgba(38,43,67,0.9)]">{row.name}</p>
                          </div>
                          <div className="w-[200px] px-5">
                            <p className="text-[14px] text-[rgba(38,43,67,0.7)]">{row.date}</p>
                          </div>
                          <div className="w-[160px] px-5">
                            {row.status === "Selesai" ? (
                              <span className="inline-flex items-center justify-center rounded-full bg-[#e8f5e9] px-3 py-1 text-[12px] font-medium text-[#4caf50]">
                                Selesai
                              </span>
                            ) : (
                              <span className="inline-flex items-center justify-center rounded-full bg-[#ffebee] px-3 py-1 text-[12px] font-medium text-[#f44336]">
                                Ditolak
                              </span>
                            )}
                          </div>
                          <div className="w-[200px] px-5">
                            <p className="text-[14px] text-[rgba(38,43,67,0.7)]">{row.paket}</p>
                          </div>
                          <div className="flex-1 flex justify-end px-5 pr-8">
                            <button className="flex items-center justify-center p-2 rounded hover:bg-[#f4f5f8] transition-colors">
                              <ArrowUpRightIcon />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

      </div>
    </section>
  );
}
