# AI Project Instructions

Dokumen ini memberikan panduan tetap bagi AI untuk memahami konteks proyek dan membantu pengembangan dengan konsisten.

## 1. Ringkasan proyek dan tujuan utama

Aplikasi backend berbasis TypeScript menggunakan NestJS — layanan administratif untuk proses pengajuan, fasilitasi, notifikasi, manajemen lembaga, dan autentikasi. Tujuan utama: menyediakan API yang aman dan terstruktur untuk alur pengajuan dan fasilitasi, dengan persistence lewat Prisma / SQL, pengiriman email, dan modul notifikasi.

> Catatan: Analisis didasarkan pada struktur repo saat ini.

## 2. Masalah yang diselesaikan

- Menyediakan alur digital untuk pengajuan administrasi (pencairan, penolakan, proposal, dsb).
- Menyederhanakan manajemen lembaga dan data pengguna.
- Otomatisasi notifikasi dan email terkait status pengajuan.
- Menjaga integritas data dan histori lewat migrasi Prisma.

## 3. Tech stack

- Bahasa: TypeScript
- Framework: NestJS
- ORM: Prisma
- Package manager: pnpm
- Test runner: Jest
- Lint/config: ESLint, `tsconfig.json`
- DB: SQL (Prisma migrations)
- Storage lokal untuk upload (direktori `uploads/`)

## 4. Struktur folder & fungsi direktori utama

- `src/` — kode aplikasi utama
  - `main.ts` — entrypoint
  - `app.module.ts` — root module
  - `auth/` — autentikasi (controllers, services, strategi, guards)
  - `prisma/` — PrismaService, koneksi DB
  - `pengajuan/`, `fasilitasi/`, `lembaga/`, `notifikasi/`, `mail/` — domain modules
  - `common/` — constants, filters, upload helpers
- `prisma/` — `schema.prisma`, `migrations/`, `seed.ts`
- `docs/` — dokumentasi fitur dan rencana teknis
- `uploads/` — file storage lokal (proposal, sertifikat, dsb)
- `test/` — e2e/test config

## 5. Arsitektur aplikasi

- Modular NestJS (feature modules)
- Lapisan: Controllers (HTTP) → Services (business logic) → Prisma (persistence)
- Cross-cutting: Guards, Interceptors, Filters, DTO/Validation
- Auth via strategi (lihat `auth/strategies/`)

## 6. Coding standards & naming conventions

- Tipe eksplisit (hindari `any`)
- Classes/Modules: `PascalCase` (`XModule`, `XService`)
- Files: `kebab-case`
- Variables / methods: `camelCase`
- DTOs: gunakan class + `class-validator`
- Controllers tipis; logika bisnis di Services
- Inject `PrismaService` untuk akses DB
- Gunakan `async/await` dan error handling via Nest exceptions/filters

## 7. Design / architectural patterns

- Dependency Injection (NestJS)
- Modularization (feature modules)
- DTO + Validation
- Strategy/Guard untuk auth
- Event/Notification pattern untuk notifikasi & email

## 8. Business rules & batasan sistem

- Workflow pengajuan: draft → submitted → approved/denied → pencairan
- Aturan unik terkait sertifikat/NIK telah diubah melalui migrasi — cek `prisma/migrations/`
- Role-based access control (admin vs user)
- Upload tersimpan lokal; production disarankan gunakan object storage
- Perubahan DB harus melalui migrasi Prisma dengan rencana rollback

## 9. Fitur utama yang tersedia

- Autentikasi dan manajemen akun
- Pengajuan: CRUD + workflow status
- Fasilitasi domain
- Manajemen lembaga
- Notifikasi & Email
- File upload & penyimpanan lokal
- Skrip migrasi dan seed Prisma

## 10. Panduan menambahkan fitur baru

1. Rancang entitas DB → update `prisma/schema.prisma`.
2. Buat migration: `npx prisma migrate dev --name add_<feature>`.
3. Tambah modul NestJS: module, controller, service, DTO.
4. Inject `PrismaService` untuk akses DB.
5. Tambah unit & e2e tests.
6. Update `docs/` dan `README.md`.
7. Jalankan:

```bash
pnpm install
pnpm lint
pnpm build
pnpm test
```

8. Buat PR dengan deskripsi perubahan, langkah testing, dan instruksi migrasi.

## 11. Hal-hal yang harus dihindari

- Mengubah/rename kolom DB tanpa migrasi dan data plan
- Menghapus riwayat `prisma/migrations/`
- Commit secrets/kunci ke repo
- Refactor besar tanpa incremental PR dan tests
- Menyimpan file besar ke repo (gunakan storage eksternal)

## 12. Instruksi khusus untuk AI saat membantu development

- Tampilkan ringkasan perubahan singkat sebelum menerapkan patch.
- Jangan ubah skema DB tanpa menjelaskan migrasi dan rollback.
- Sertakan file yang diubah, alasan, dan perintah untuk menjalankan & test.
- Ikuti boundaries modul NestJS: controllers tipis, services bertanggung jawab.
- Hindari `any`; gunakan tipe eksplisit.
- Tambah/ubah test untuk perubahan behaviour.
- Dokumentasikan API baru di `docs/`.
- Jika ragu soal business rule: tanyakan, jangan berasumsi.
- Untuk dependencies baru: jelaskan alasan dan update `package.json`.

## 13. Checklist validasi sebelum kode dianggap selesai

- Lint: `pnpm lint` — no blocking errors
- Type-check / build: `pnpm build`
- Tests: unit & e2e passing
- Prisma migrations dibuat dan terdokumentasi
- Env vars baru dicatat di `README.md` atau `.env.example`
- API docs diperbarui di `docs/`
- Tidak ada secrets di commit
- PR berisi testing steps dan migration notes
- Backwards compatibility diverifikasi

---

## Pertanyaan terbuka untuk dilengkapi

1. DB provider yang dipakai (Postgres / MySQL / SQLite)?

- Jawaban (default): Postgres. Jika berbeda, sesuaikan `DATABASE_URL` dan migrasi Prisma.

2. Metode auth utama (JWT / session / OAuth)?

- Jawaban (default): JWT (access + optional refresh token). Sesuaikan jika menggunakan OAuth2.

3. CI/CD pipeline (GitHub Actions / lain)?

- Jawaban (default): Tidak ditemukan pipeline di repo — rekomendasi: GitHub Actions untuk build, lint, test, dan deploy.

4. Kebijakan deployment & secrets management?

- Jawaban (default): Gunakan environment variables + GitHub Secrets (atau provider CI secrets). Simpan cred/keys di secret store; jangan commit ke repo.

5. Standar commit/PR (conventional commits?)

- Jawaban (default): Conventional Commits + feature branches + PR review untuk semua perubahan.

6. Target coverage minimal untuk tests?

- Jawaban (default): Unit test >= 70%; e2e untuk alur kritis minimal tersedia (tidak dipatok angka ketat).

7. Ada kebijakan API versioning?

- Jawaban (default): Saat ini tidak eksplisit — rekomendasi: versi API (`/v1`) saat membuat perubahan breaking.

8. Haruskah upload dipindah ke object storage di produksi?

- Jawaban (default): Ya — gunakan S3/GCS atau kompatibel S3 untuk produksi; `uploads/` untuk dev/local only.

9. Pemilik/maintainer tiap modul (contact)?

- Jawaban (default): Belum ditentukan di repo; rekomendasi: tambahkan CODEOWNERS atau dokumentasi pemilik modul.

10. Checklist internal lain (SAST, dependency scans)?

- Jawaban (default): Rekomendasi: aktifkan SAST (CodeQL), Dependabot/renovate, dan secret scanning pada pipeline.