# Tech Plan (Notion-Ready) - Sequence Diagram and API Specification

Folder ini berisi dokumen markdown per development phase, per modul, dan per submodul.

Scope dokumen ini:

- Fokus pada section Sequence Diagram dan API Specification.
- Siap dipindahkan ke Notion dengan struktur bertingkat.
- Konten bisa diganti per submodul tanpa mengubah kerangka utama.

## Struktur File

- `docs/tech-plan/_submodule-template.md`
- `docs/tech-plan/development-2-auth-user-management.md`
- `docs/tech-plan/development-3-pengajuan.md`
- `docs/tech-plan/development-4-notifikasi.md`

## Mapping Development Phase

### Development 2 - Authentication and User Management

- Auth Module
  - Register
  - Login (Email / Password)
  - Google OAuth
  - Refresh Token
  - Reset Password
- Admin Fasilitasi Module
  - Kelola Jenis Fasilitasi
  - Kelola Paket Fasilitasi
  - Upload Template
- Lembaga Module
  - Daftar Lembaga Budaya
  - Update Lembaga
  - Upload Sertifikat NIK
- Admin Account Module
  - Kelola Akun Admin
  - Reset Password Admin

### Development 3 - Pengajuan (Pendaftaran, Pelaporan, Pencairan Dana)

- Pengajuan Module (User)
  - Submit Pengajuan Pentas
  - Submit Pengajuan Hibah
  - Upload Laporan Kegiatan
  - Revisi Pengajuan
- Pengajuan Module (Admin)
  - Review Pemeriksaan
  - Survey Lapangan (Hibah)
  - Surat Persetujuan
  - Review Laporan Kegiatan
  - Pencairan Dana (Pentas)
  - Pengiriman Sarana (Hibah)

### Development 4 - Notifikasi

- Notifikasi Module
  - Kirim Notifikasi
  - Baca Notifikasi
