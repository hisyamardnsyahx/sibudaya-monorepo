"use client";

import Link from "next/link";
import { useState } from "react";

// Icons
function CheckIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 6L9 17L4 12" stroke="#72e128" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 6L6 18M6 6L18 18" stroke="#ff4d49" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function StarIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function PackageIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M21 16V8C21 6.89543 20.1046 6 19 6H5C3.89543 6 3 6.89543 3 8V16C3 17.1046 3.89543 18 5 18H19C20.1046 18 21 17.1046 21 16Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M8 10L12 14L16 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19Z" stroke="rgba(38,43,67,0.4)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M21 21L16.65 16.65" stroke="rgba(38,43,67,0.4)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M4 6H20M7 12H17M10 18H14" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function ArrowUpDownIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M7 3L7 21M7 3L3 7M7 3L11 7M17 21V3M17 21L13 17M17 21L21 17" stroke="#c23513" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function ExportIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 15V3M12 15L8 11M12 15L16 11M2 17V20C2 20.5523 2.44772 21 3 21H21C21.5523 21 22 20.5523 22 20V17" stroke="#c23513" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function CouponIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 4C2 3.44772 2.44772 3 3 3H21C21.5523 3 22 3.44772 22 4V9C20.8954 9 20 9.89543 20 11C20 12.1046 20.8954 13 22 13V18C22 18.5523 21.5523 19 21 19H3C2.44772 19 2 18.5523 2 18V13C3.10457 13 4 12.1046 4 11C4 9.89543 3.10457 9 2 9V4ZM9 6V16H11V6H9Z" fill="currentColor"/>
    </svg>
  );
}

function ShoppingBagIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M7 8V6C7 3.23858 9.23858 1 12 1C14.7614 1 17 3.23858 17 6V8H20C20.5523 8 21 8.44772 21 9V21C21 21.5523 20.5523 22 20 22H4C3.44772 22 3 21.5523 3 21V9C3 8.44772 3.44772 8 4 8H7ZM7 10H5V20H19V10H17V12H15V10H9V12H7V10ZM9 8H15V6C15 4.34315 13.6569 3 12 3C10.3431 3 9 4.34315 9 6V8Z" fill="currentColor"/>
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M8 2V5" stroke="#4a5066" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M16 2V5" stroke="#4a5066" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M3 9H21" stroke="#4a5066" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="3" y="4" width="18" height="17" rx="2" stroke="#4a5066" strokeWidth="2"/>
      <rect x="7" y="12" width="3" height="3" rx="0.5" fill="#4a5066"/>
      <rect x="12" y="12" width="3" height="3" rx="0.5" fill="#4a5066"/>
    </svg>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M8 8H16V16" stroke="#c23513" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M16 8L8 16" stroke="#c23513" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

const dummyTableData = [
  { kegiatan: "Sanggar Tribhuwana", tanggal: "14 Januari 2026", status: "Selesai", paket: "Pembinaan" },
  { kegiatan: "Sanggar Tribhuwana", tanggal: "14 Januari 2026", status: "Ditolak", paket: "Paket A" },
  { kegiatan: "Sanggar Tribhuwana", tanggal: "14 Januari 2026", status: "Selesai", paket: "Paket B" },
  { kegiatan: "Sanggar Tribhuwana", tanggal: "14 Januari 2026", status: "Selesai", paket: "Paket B" },
];

export default function RiwayatFasilitasiPage() {
  const [activeTab, setActiveTab] = useState<"pentas" | "hibah">("pentas");

  return (
    <section className="h-full overflow-y-auto px-4 py-6 sm:px-6">
      <div className="mx-auto w-full max-w-237.5 pb-10 pt-6 lg:pt-7">
        
        {/* Page Header */}
        <div className="flex flex-col gap-4 mb-8">
          <h1 className="text-[28px] font-bold leading-10.5 text-[rgba(38,43,67,0.9)]">
            Riwayat Fasilitasi
          </h1>
          <p className="text-[13px] leading-5 text-[rgba(38,43,67,0.9)]">
            Pantau perkembangan pengajuan fasilitasi pentas dan sarana prasarana yang telah diajukan.
          </p>
        </div>

        {/* Tabs and Export */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3 overflow-x-auto pb-1">
            <button
              onClick={() => setActiveTab("pentas")}
              className={`flex shrink-0 items-center gap-2 rounded-lg border px-4 py-2 text-[15px] font-medium leading-[22px] transition-colors ${
                activeTab === "pentas"
                  ? "border-[#c23513] bg-[#c23513] text-white shadow-[0_2px_6px_0_rgba(38,43,67,0.14)]"
                  : "border-[#c23513] bg-white text-[#c23513] hover:bg-[rgba(194,53,19,0.04)]"
              }`}
            >
              <CouponIcon />
              <span>Pengajuan Pentas</span>
            </button>
            <button
              onClick={() => setActiveTab("hibah")}
              className={`flex shrink-0 items-center gap-2 rounded-lg border px-4 py-2 text-[15px] font-medium leading-[22px] transition-colors ${
                activeTab === "hibah"
                  ? "border-[#c23513] bg-[#c23513] text-white shadow-[0_2px_6px_0_rgba(38,43,67,0.14)]"
                  : "border-[#c23513] bg-white text-[#c23513] hover:bg-[rgba(194,53,19,0.04)]"
              }`}
            >
              <ShoppingBagIcon />
              <span>Pengajuan Hibah</span>
            </button>
          </div>
          <button className="flex shrink-0 items-center gap-2 rounded-lg border border-transparent bg-[#f1e4de] px-4 py-2 text-[#c23513] transition-colors hover:bg-[rgba(194,53,19,0.12)] font-medium">
            <ExportIcon />
            <span>Export Tabel</span>
          </button>
        </div>

        {/* Date Range Filters */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 mb-6">
          <div className="flex h-12 w-full items-center justify-between rounded-lg border border-[rgba(38,43,67,0.12)] bg-white px-4">
            <input type="text" placeholder="Mulai tanggal" className="h-full w-full bg-transparent text-[15px] outline-none placeholder:text-[rgba(38,43,67,0.4)]" />
            <CalendarIcon />
          </div>
          <div className="flex h-12 w-full items-center justify-between rounded-lg border border-[rgba(38,43,67,0.12)] bg-white px-4">
            <input type="text" placeholder="Sampai" className="h-full w-full bg-transparent text-[15px] outline-none placeholder:text-[rgba(38,43,67,0.4)]" />
            <CalendarIcon />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6 mb-6">
          <div className="flex flex-col gap-2 rounded-[10px] bg-white p-5 shadow-[0_4px_14px_0_rgba(38,43,67,0.16)]">
            <div className="flex items-center gap-4">
              <div className="flex size-11 items-center justify-center rounded-lg bg-[rgba(114,225,40,0.16)]">
                <CheckIcon />
              </div>
              <p className="text-[28px] font-medium leading-9 text-[rgba(38,43,67,0.9)]">3</p>
            </div>
            <p className="text-[14px] leading-5 text-[rgba(38,43,67,0.7)]">Pengajuan Disetujui</p>
          </div>
          
          <div className="flex flex-col gap-2 rounded-[10px] bg-white p-5 shadow-[0_4px_14px_0_rgba(38,43,67,0.16)]">
            <div className="flex items-center gap-4">
              <div className="flex size-11 items-center justify-center rounded-lg bg-[rgba(255,77,73,0.16)]">
                <XIcon />
              </div>
              <p className="text-[28px] font-medium leading-9 text-[rgba(38,43,67,0.9)]">2</p>
            </div>
            <p className="text-[14px] leading-5 text-[rgba(38,43,67,0.7)]">Pengajuan Ditolak</p>
          </div>
        </div>

        {/* Paket yang Disetujui Section */}
        <div className="rounded-[10px] bg-white p-5 shadow-[0_4px_14px_0_rgba(38,43,67,0.16)] mb-6">
          <h3 className="text-[16px] font-medium leading-6 text-[rgba(38,43,67,0.9)] mb-5">Paket yang Disetujui</h3>
          <div className="flex flex-wrap gap-6 lg:gap-12">
            <div className="flex items-center gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[rgba(194,53,19,0.16)] text-[#c23513]">
                <StarIcon />
              </div>
              <div className="flex flex-col">
                <p className="text-[15px] font-medium leading-[22px] text-[rgba(38,43,67,0.9)]">Pembinaan</p>
                <p className="text-[13px] leading-5 text-[rgba(38,43,67,0.7)]">1 Paket</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[rgba(194,53,19,0.16)] text-[#c23513]">
                <StarIcon />
              </div>
              <div className="flex flex-col">
                <p className="text-[15px] font-medium leading-[22px] text-[rgba(38,43,67,0.9)]">Paket A</p>
                <p className="text-[13px] leading-5 text-[rgba(38,43,67,0.7)]">0 Paket</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[rgba(38,198,249,0.16)] text-[#26c6f9]">
                <PackageIcon />
              </div>
              <div className="flex flex-col">
                <p className="text-[15px] font-medium leading-[22px] text-[rgba(38,43,67,0.9)]">Paket B</p>
                <p className="text-[13px] leading-5 text-[rgba(38,43,67,0.7)]">2 Paket</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[rgba(38,198,249,0.16)] text-[#26c6f9]">
                <PackageIcon />
              </div>
              <div className="flex flex-col">
                <p className="text-[15px] font-medium leading-[22px] text-[rgba(38,43,67,0.9)]">Paket C</p>
                <p className="text-[13px] leading-5 text-[rgba(38,43,67,0.7)]">0 Paket</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[rgba(38,198,249,0.16)] text-[#26c6f9]">
                <PackageIcon />
              </div>
              <div className="flex flex-col">
                <p className="text-[15px] font-medium leading-[22px] text-[rgba(38,43,67,0.9)]">Paket D</p>
                <p className="text-[13px] leading-5 text-[rgba(38,43,67,0.7)]">0 Paket</p>
              </div>
            </div>
          </div>
        </div>

        {/* Table Section */}
        <div className="rounded-[10px] bg-white shadow-[0_4px_14px_0_rgba(38,43,67,0.16)]">
          {/* Search & Toolbar */}
          <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex h-12 w-full items-center gap-2.5 rounded-lg border-2 border-[#c23513] px-4 sm:max-w-111.75">
              <SearchIcon />
              <input
                type="text"
                placeholder="Cari bedasarkan nama"
                className="flex-1 bg-transparent text-[15px] leading-6 text-[rgba(38,43,67,0.9)] outline-none placeholder:text-[rgba(38,43,67,0.4)]"
              />
            </div>
            <div className="flex items-center gap-2.5">
              <button className="flex items-center justify-center gap-2.5 rounded-[10px] border border-[#c23513] px-6.5 py-2 transition-colors hover:bg-[rgba(194,53,19,0.04)]">
                <span className="text-[17px] font-medium capitalize leading-6.5 text-[#c23513]">Terbaru</span>
                <ArrowUpDownIcon />
              </button>
              <button className="flex items-center justify-center gap-2.5 rounded-[10px] bg-[#c23513] px-6.5 py-2 shadow-[0_2px_6px_0_rgba(38,43,67,0.14)] transition-colors hover:bg-[#a62c10]">
                <span className="text-[17px] font-medium capitalize leading-6.5 text-white">Filter</span>
                <FilterIcon />
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <div className="min-w-237.5">
              {/* Header */}
              <div className="flex h-16 border-b border-[rgba(38,43,67,0.12)] bg-[#f5f5f7]">
                <div className="flex items-center p-5 w-[250px]">
                  <p className="flex-1 text-[13px] font-medium uppercase leading-6 tracking-[0.2px] text-[rgba(38,43,67,0.9)]">NAMA KEGIATAN</p>
                  <div className="h-3.5 w-0.5 bg-[rgba(38,43,67,0.12)]" />
                </div>
                <div className="flex items-center p-5 flex-1 min-w-0">
                  <p className="flex-1 text-[13px] font-medium uppercase leading-6 tracking-[0.2px] text-[rgba(38,43,67,0.9)]">TANGGAL PENGAJUAN</p>
                  <div className="h-3.5 w-0.5 bg-[rgba(38,43,67,0.12)]" />
                </div>
                <div className="flex items-center p-5 w-[165px]">
                  <p className="flex-1 text-[13px] font-medium uppercase leading-6 tracking-[0.2px] text-[rgba(38,43,67,0.9)]">STATUS</p>
                  <div className="h-3.5 w-0.5 bg-[rgba(38,43,67,0.12)]" />
                </div>
                <div className="flex items-center p-5 flex-1 min-w-0">
                  <p className="flex-1 text-[13px] font-medium uppercase leading-6 tracking-[0.2px] text-[rgba(38,43,67,0.9)]">PAKET DISETUJUI</p>
                  <div className="h-3.5 w-0.5 bg-[rgba(38,43,67,0.12)]" />
                </div>
                <div className="flex items-center p-5 w-[120px]">
                  <p className="flex-1 text-center text-[13px] font-medium uppercase leading-6 tracking-[0.2px] text-[rgba(38,43,67,0.9)]">DETAIL</p>
                </div>
              </div>

              {/* Rows */}
              {dummyTableData.map((row, index) => (
                <div key={index} className={`flex h-12.5 items-center ${index < dummyTableData.length - 1 ? 'border-b border-[rgba(38,43,67,0.12)]' : ''}`}>
                  <div className="w-[250px] px-5">
                    <p className="text-[15px] font-medium leading-5.5 text-[rgba(38,43,67,0.9)]">{row.kegiatan}</p>
                  </div>
                  <div className="flex-1 min-w-0 px-5">
                    <p className="text-[15px] leading-5.5 text-[rgba(38,43,67,0.7)]">{row.tanggal}</p>
                  </div>
                  <div className="w-[165px] px-5">
                    {row.status === "Selesai" ? (
                      <span className="inline-flex items-center justify-center whitespace-nowrap rounded-full px-2 py-0.5 text-[13px] font-medium leading-5 bg-[rgba(114,225,40,0.16)] text-[#72e128]">
                        Selesai
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center whitespace-nowrap rounded-full px-2 py-0.5 text-[13px] font-medium leading-5 bg-[#c23513] text-white">
                        Ditolak
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 px-5">
                    <p className="text-[15px] leading-5.5 text-[rgba(38,43,67,0.7)]">{row.paket}</p>
                  </div>
                  <div className="w-[120px] px-5 flex justify-center">
                    <Link
                      href="#"
                      className="inline-flex size-8.5 items-center justify-center rounded-full text-[#c23513] transition-colors hover:bg-[rgba(194,53,19,0.12)]"
                    >
                      <ArrowUpRightIcon />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
