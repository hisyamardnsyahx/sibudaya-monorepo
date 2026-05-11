# Dokumentasi Proyek Sibudaya-be

## 📌 Deskripsi Proyek
**Sibudaya-be** adalah backend API untuk sistem pengelolaan lembaga budaya dan pengajuan fasilitasi di Dinas Kebudayaan. Sistem ini menangani pendaftaran lembaga, verifikasi berkas, pengajuan proposal fasilitasi (Pentas & Hibah), pelacakan proses (workflow), hingga pelaporan dan pencairan dana.

Sistem ini juga dilengkapi dengan fitur analitik internal untuk memantau kunjungan halaman web oleh pengguna.

---

## 🛠️ Tech Stack
- **Framework:** NestJS (Node.js)
- **Language:** TypeScript
- **ORM:** Prisma
- **Database:** PostgreSQL
- **Autentikasi:** JWT, Passport (Local & JWT)
- **Email Service:** Resend
- **Dokumentasi API:** Swagger (tersedia di `/api/docs` jika diaktifkan)

---

## 🏗️ Arsitektur
Proyek ini menggunakan pola **Modular Monolith** standar NestJS. Setiap fitur utama dikelompokkan dalam modulnya masing-masing yang berisi Controller, Service, dan DTO.

### Struktur Direktori Utama
```text
src/
├── admin/          # Modul khusus untuk operasi Admin & Super Admin
│   ├── lembaga/    # Manajemen akun lembaga oleh admin
│   └── pengajuan/  # Manajemen pengajuan, statistik, dan dashboard
├── analytics/      # Sistem tracking kunjungan web
├── auth/           # Autentikasi (Login, Register, Verifikasi Email, dsb.)
├── common/         # Utilities, guards, interceptors, dan region master data
├── fasilitasi/     # Master data jenis dan paket fasilitasi
├── lembaga/        # Manajemen profil lembaga (User side)
├── mail/           # Integrasi pengiriman email via Resend
├── notifikasi/     # Sistem notifikasi in-app
├── pengajuan/      # Transaksi pengajuan fasilitasi (User side)
└── prisma/         # Prisma Service untuk akses database
```

---

## 🔑 Fitur Utama

### 1. Autentikasi & Akun
- Registrasi menggunakan NIK dan Email.
- Verifikasi email wajib sebelum akun aktif.
- Login menghasilkan JWT Access Token dan Refresh Token.
- Role-based access control: `USER` (Lembaga), `ADMIN`, `SUPER_ADMIN`.

### 2. Manajemen Lembaga Budaya
- Pengisian data profil lembaga.
- Unggah sertifikat NIK untuk verifikasi.
- Integrasi data wilayah (DIY) untuk alamat lembaga.

### 3. Pengajuan Fasilitasi (Workflow)
Sistem pengajuan memiliki alur yang dinamis (timeline):
1. **Pengajuan**: Lembaga memilih paket dan mengunggah proposal.
2. **Pemeriksaan**: Admin memeriksa berkas.
3. **Survey**: (Opsional) Penjadwalan survey lapangan.
4. **Persetujuan**: Penerbitan surat persetujuan.
5. **Pencairan / Pengiriman**: Proses dana ditransfer atau barang dikirim.
6. **Laporan**: Lembaga mengunggah laporan kegiatan.

### 4. Dashboard & Analytics
- **Web Analytics**: Mencatat setiap perpindahan halaman dari frontend untuk menghitung jumlah kunjungan.
- **Dashboard Admin**: Menampilkan statistik jumlah lembaga terdaftar, kunjungan web, dan ringkasan status pengajuan.
- **Export Data**: Kemampuan mengunduh riwayat pengajuan dalam format CSV yang kompatibel dengan Excel.

---

## 🗃️ Database Models (Prisma)
Beberapa model inti dalam database:
- `users`: Akun dasar pengguna.
- `lembaga_budaya`: Profil lembaga yang terikat ke user.
- `pengajuan`: Transaksi utama pengajuan fasilitasi.
- `web_visits`: Log kunjungan halaman web.
- `reg_provinsi`, `reg_kabupaten`, `reg_kecamatan`, `reg_kelurahan`: Master data wilayah DIY.

---

## 📚 Dokumen Terkait
- [API List & Response JSON](./api-list-response.md) — Daftar lengkap endpoint dan contoh datanya.
- [Frontend Integration Guide](../FRONTEND_INTEGRATION.md) — Panduan khusus untuk developer frontend (Analytics, Dashboard, CSV).
