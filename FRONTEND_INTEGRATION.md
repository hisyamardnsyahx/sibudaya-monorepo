# Panduan Integrasi Frontend — Web Analytics & Admin Dashboard

> Dokumen ini dibuat untuk Frontend Developer agar bisa mengintegrasikan
> fitur web analytics, dashboard admin, dan halaman riwayat fasilitasi
> dengan benar menggunakan API Sibudaya-be.

---

## 1. Web Visit Tracking (Kunjungan Halaman)

### Cara Kerja

```
Frontend (Next.js)                      Backend (NestJS)               Database
       │                                        │                          │
 Setiap page navigation                         │                          │
 (useEffect + pathname)  ── POST /analytics/visit ──────────────> UPSERT web_visits
       │                    body: { path, visitor_id }                     │
       │                                        │                          │
 Tidak perlu menunggu                    204 No Content                    │
 response (fire & forget)                       │                          │
                                                │                          │
 Admin buka dashboard   ── GET /admin/pengajuan/dashboard ──────> COUNT(*) web_visits
       │                                        │                          │
       │                         { jumlah_kunjungan_web: 142 }            │
```

### Implementasi di Next.js

**Buat custom hook:**

```typescript
// hooks/usePageTracking.ts
'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const VISITOR_ID_STORAGE_KEY = 'sibudaya_visitor_id';

function getVisitorId() {
  const existing = localStorage.getItem(VISITOR_ID_STORAGE_KEY);
  if (existing) return existing;

  const visitorId = crypto.randomUUID();
  localStorage.setItem(VISITOR_ID_STORAGE_KEY, visitorId);
  return visitorId;
}

export function usePageTracking() {
  const pathname = usePathname();

  useEffect(() => {
    const visitorId = getVisitorId();

    // Fire & forget — jangan await, jangan tampilkan error ke user
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/analytics/visit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: pathname, visitor_id: visitorId }),
    }).catch(() => {
      // Abaikan error jaringan — analytics bukan fitur kritis
    });
  }, [pathname]); // Dipanggil ulang setiap user berpindah halaman
}
```

**Pasang di root layout (satu kali saja):**

```typescript
// app/layout.tsx
'use client';

import { usePageTracking } from '@/hooks/usePageTracking';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  usePageTracking(); // ← cukup satu baris ini

  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
```

> **Catatan:** Endpoint `POST /analytics/visit` bersifat publik (tidak butuh token JWT).

---

## 2. Dashboard Admin

**Endpoint:** `GET /api/v1/admin/pengajuan/dashboard`

**Headers:** `Authorization: Bearer <token>`

**Response Shape:**
```json
{
  "statistik": {
    "jumlah_nik_terdaftar": 87,
    "jumlah_kunjungan_web": 1042,
    "total_pengajuan": 210,
    "dalam_proses": 45,
    "perlu_tindakan": 12,
    "selesai": 150,
    "ditolak": 15
  },
  "daftar_terbaru": [ ...10 pengajuan terbaru... ]
}
```

**Filter opsional (query params):**
| Param | Contoh | Keterangan |
|-------|--------|------------|
| `start_date` | `2026-01-01` | Filter `jumlah_kunjungan_web` dari tanggal ini |
| `end_date` | `2026-12-31` | Filter `jumlah_kunjungan_web` sampai tanggal ini |
| `jenis_fasilitasi_id` | `1` | Filter statistik pengajuan per jenis |

---

## 3. Riwayat Fasilitasi — List Pengajuan

**Endpoint:** `GET /api/v1/admin/pengajuan`

**Response Shape (dengan pagination):**
```json
{
  "data": [ ...list pengajuan... ],
  "meta": {
    "total": 210,
    "page": 1,
    "limit": 10,
    "total_pages": 21
  }
}
```

**Query Params yang didukung:**
| Param | Contoh | Keterangan |
|-------|--------|------------|
| `jenis_fasilitasi_id` | `1` | Filter Pentas (1) atau Hibah (2) |
| `status` | `SELESAI` | `DALAM_PROSES`, `SELESAI`, `DITOLAK` |
| `search` | `sanggar` | Cari nama lembaga atau judul kegiatan |
| `start_date` | `2026-01-01` | Filter tanggal pengajuan mulai dari |
| `end_date` | `2026-12-31` | Filter tanggal pengajuan sampai |
| `page` | `1` | Halaman ke-berapa |
| `limit` | `10` | Jumlah data per halaman |
| `sort_by` | `tanggal_pengajuan` | `tanggal_pengajuan`, `nama_lembaga`, `status` |
| `sort_order` | `desc` | `asc` atau `desc` |

---

## 4. Statistik Per Paket Fasilitasi

**Endpoint:** `GET /api/v1/admin/pengajuan/statistik/paket`

**Query Params:**
| Param | Contoh | Keterangan |
|-------|--------|------------|
| `jenis_fasilitasi_id` | `1` | Opsional, filter per jenis |

**Response Shape:**
```json
{
  "total_disetujui": 150,
  "total_ditolak": 15,
  "breakdown_per_paket": [
    {
      "paket_id": "uuid...",
      "nama_paket": "Pentas Seni",
      "jenis_fasilitasi": "Fasilitasi Pentas",
      "jumlah_disetujui": 90
    },
    {
      "paket_id": "uuid...",
      "nama_paket": "Pembinaan Sanggar",
      "jenis_fasilitasi": "Fasilitasi Pentas",
      "jumlah_disetujui": 60
    }
  ]
}
```

---

## 5. Export Riwayat ke Excel / CSV

**Endpoint:** `GET /api/v1/admin/pengajuan/export/csv`

**Query Params:** Sama dengan endpoint List Pengajuan (filter berlaku).

**Cara Implementasi di Frontend:**

```typescript
// Cara 1: Buka langsung di browser tab baru (paling sederhana)
const handleExport = () => {
  const params = new URLSearchParams({
    jenis_fasilitasi_id: '1',
    start_date: '2026-01-01',
    end_date: '2026-12-31',
  });
  window.open(
    `${process.env.NEXT_PUBLIC_API_URL}/admin/pengajuan/export/csv?${params}`,
    '_blank'
  );
};

// Cara 2: Fetch dengan token JWT (jika diperlukan)
const handleExportWithAuth = async () => {
  const token = localStorage.getItem('access_token');
  const res = await fetch(`${API_URL}/admin/pengajuan/export/csv`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `riwayat_fasilitasi_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};
```

> **Catatan:** File CSV di-encode dengan **UTF-8 BOM** sehingga karakter Indonesia (ä, é, dsb.) terbaca dengan benar saat dibuka di Microsoft Excel.

---

## 6. Ringkasan Semua Endpoint Analytics & Dashboard

| Method | Endpoint | Auth | Keterangan |
|--------|----------|------|------------|
| `POST` | `/analytics/visit` | ❌ Publik | Catat kunjungan halaman |
| `GET` | `/admin/pengajuan/dashboard` | ✅ Admin | Dashboard statistik |
| `GET` | `/admin/pengajuan` | ✅ Admin | List pengajuan + pagination |
| `GET` | `/admin/pengajuan/statistik/paket` | ✅ Admin | Statistik per paket |
| `GET` | `/admin/pengajuan/export/csv` | ✅ Admin | Export ke CSV/Excel |
| `GET` | `/regions/provinsi` | ❌ Publik | Dropdown provinsi |
| `GET` | `/regions/kabupaten?provinsi_id=34` | ❌ Publik | Dropdown kabupaten |
| `GET` | `/regions/kecamatan?kabupaten_id=3401` | ❌ Publik | Dropdown kecamatan |
| `GET` | `/regions/kelurahan?kecamatan_id=340101` | ❌ Publik | Dropdown kelurahan |
