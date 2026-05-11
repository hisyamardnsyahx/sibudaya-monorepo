# Project Overview

## Tech Stack
- Framework: NestJS (Node.js)
- Language: TypeScript
- Styling: N/A (Backend API)
- Database: PostgreSQL with Prisma ORM
- State Management: N/A (Backend API)
- Deployment: Currently running locally, uses standard NestJS build process (`pnpm build`, `pnpm start:dev`).

---

# Project Structure

- `src/`: Main source code directory.
  - `admin/`: Module for admin-specific operations.
    - `lembaga/`: Admin API for managing Lembaga Budaya accounts.
    - `pengaturan-akun/`: Superadmin API for managing Admin accounts.
  - `auth/`: Authentication and authorization logic (JWT, Passport).
  - `analytics/`: Web visit tracking module (public endpoint + query service).
  - `common/`: Shared utilities, decorators, guards, filters, etc.
  - `fasilitasi/`: Management of facilitation types (Jenis Fasilitasi) and packages (Paket Fasilitasi).
  - `lembaga/`: Management and verification of cultural institutions (Lembaga Budaya).
  - `mail/`: Email service integration (using Resend).
  - `notifikasi/`: In-app notification system.
  - `pengajuan/`: Handling of facilitation submissions/proposals from Lembaga Budaya.
  - `prisma/`: Prisma module and service for database access.
- `prisma/`: Database schema, migrations, and seed scripts.
- `test/`: E2E test files.
- `uploads/`: Directory for uploaded files (documents, certificates, etc).
- `FRONTEND_INTEGRATION.md`: Frontend developer guide for web analytics, dashboard, and CSV export.

---

# Features

## Authentication
- **Description:** User registration, login, and JWT-based authentication.
- **Related files:** `src/auth/`
- **Dependencies:** `@nestjs/jwt`, `@nestjs/passport`, `passport-jwt`, `passport-local`, `bcryptjs`.

## Lembaga Budaya Management
- **Description:** Registration and verification of cultural institutions, including their heads (Kepala Lembaga) and certificates (Sertifikat NIK).
- **Related files:** `src/lembaga/`
- **Flow:** User registers a Lembaga -> Uploads documents -> Admin verifies.

## Fasilitasi Management
- **Description:** CRUD for types of facilitation and specific facilitation packages with quotas and assistance values.
- **Related files:** `src/fasilitasi/`

## Pengajuan (Submission) System
- **Description:** Core system where Lembaga submits proposals for specific facilitation packages (e.g., Pentas or Hibah). Includes multi-step tracking: submission, review, approval, survey, disbursement (pencairan), and reporting (laporan).
  - **Ketentuan Frekuensi (1 Kali per Tahun):** Jika sebuah paket di-setting dengan frekuensi `SEKALI_SETAHUN` (misal: paket Pembinaan A atau B), maka Lembaga **hanya bisa menerima salah satu** dari kategori tersebut per awal tahun kalender berjalan. Jika sudah mengajukan (dan tidak ditolak/dibatalkan) untuk paket dalam kategori tersebut, pengajuan paket lain dalam kategori yang sama akan ditolak sistem.
- **Related files:** `src/pengajuan/`

## Notification & Mailing
- **Description:** Sends in-app notifications and emails for status updates and important events.
- **Related files:** `src/notifikasi/`, `src/mail/`
- **Dependencies:** `resend`

## Web Analytics
- **Description:** Tracks web page visits via a public `POST /analytics/visit` endpoint called by the Frontend on every route change. Data stored in `web_visits` table. Dashboard aggregates counts.
- **Related files:** `src/analytics/`
- **Integration Guide:** See `FRONTEND_INTEGRATION.md`

---

# Routing

_Refer to NestJS Controllers in each module for exact routes. General prefixes usually follow the module name (e.g., `/auth`, `/lembaga`, `/pengajuan`)._

---

# Components

_As a backend project, this section refers to reusable NestJS modules, providers, guards, and interceptors located mainly in `src/common/`._

---

# API & Services

- **PrismaService:** Central service for database operations (`src/prisma/`).
- **MailService:** Service for sending emails (`src/mail/`).
- **AuthService:** Handles business logic for login and token generation (`src/auth/`).

---

# Database

## Core Models
- `users`: Base user account.
- `lembaga_budaya`: Profile for cultural institutions linked to users.
- `kepala_lembaga`: Details of the head of the institution.
- `sertifikat_nik`: Certificate details for the institution.
- `jenis_fasilitasi`: Master data for types of facilitation.
- `paket_fasilitasi`: Specific packages available under a facilitation type.
- `pengajuan`: The main transaction table for submissions.
- Tracking/Status Models related to `pengajuan`:
  - `surat_persetujuan`
  - `survey_lapangan`
  - `laporan_kegiatan`
  - `pencairan_dana`
  - `pengiriman_sarana`
- `notifikasi`: In-app notifications.
- Regional Master Data: `reg_provinsi`, `reg_kabupaten`, `reg_kecamatan`, `reg_kelurahan`.
- `web_visits`: Logs page visits from Frontend for kunjungan web tracking.

---

# Environment Variables

- `DATABASE_URL`: Connection string for PostgreSQL database.
- `PORT`: Port on which the NestJS app runs (default 3000).
- `FRONTEND_URL`: URL of the frontend application (for CORS or links in emails).
- `JWT_SECRET`, `JWT_EXPIRES_IN`, `JWT_REFRESH_SECRET`, `JWT_REFRESH_EXPIRES_IN`: Configuration for JSON Web Tokens.
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL`: Credentials for the Resend email service.
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`...: Optional overrides for default seed credentials.

---

# Coding Conventions

- **Framework:** NestJS standard architecture (Modules, Controllers, Services).
- **Formatting:** Prettier and ESLint configured.
- **ORM:** Prisma used exclusively for database interactions.
- **Types:** Strict TypeScript types.

---

# Maintenance Protocol (For AntiGravity/AI Agents)

1. **Context Synchronization:** Every time a new feature is implemented, database schema is changed, or logic is significantly modified, you MUST update `context.md` (JSON format) to reflect these changes.
2. **Postman Updates:** Every time a new endpoint is created or an existing endpoint's payload/response is modified, you **MUST** update `postman_collection.json` to keep the API documentation accurate. Do not skip this step!
3. **GEMINI Updates:** Update this `gemini.md` file if the core structure, environment variables, or high-level features change.

---

# Recent Changes

## 2026-05-10
- **Changes:** Initialized `gemini.md` documentation.
- **Files changed:** `gemini.md`
- **Impact:** Established a living documentation file to track project structure and updates.

## 2026-05-10 (Phase 1 Auth - Email Verification)
- **Changes:** Implemented email verification flow for new Lembaga registrations and forgot-password via email flow.
- **Files changed:** `prisma/schema.prisma`, `src/auth/auth.service.ts`, `src/auth/auth.controller.ts`, `src/mail/mail.service.ts`, DTOs.
- **Impact:** Registrations no longer auto-login, require email verification. Forgot password uses email instead of NIK. Resend verification has rate-limiting.

## 2026-05-11 (Regional Database & Seeding)
- **Changes:** Implemented regional hierarchy (Provinsi, Kabupaten, Kecamatan, Kelurahan) specifically for DIY. Upgraded address fields in `lembaga_budaya` and updated `RegisterDto` + `AdminLembagaService`. Created public GET endpoints for dropdowns.
- **Files changed:** `prisma/schema.prisma`, `prisma/seed-regions.ts`, `src/common/region/`, `src/auth/auth.service.ts`, `src/auth/dto/register.dto.ts`, `src/admin/lembaga/`.
- **Impact:** Address input is now validated via master data dropdowns. `pnpm db:seed` runs both standard seed and full region seed for DIY. Postman collection updated.

## 2026-05-11 (Analytics, Dashboard Stats & Riwayat Fasilitasi)
- **Changes:** Added web visit tracking (`web_visits` table + `AnalyticsModule`), updated Dashboard to include `jumlah_nik_terdaftar` & `jumlah_kunjungan_web`, upgraded `findAll` with full pagination metadata, added `GET /admin/pengajuan/statistik/paket` and `GET /admin/pengajuan/export/csv`.
- **Files changed:** `prisma/schema.prisma`, `src/analytics/`, `src/admin/pengajuan/admin-pengajuan.controller.ts`, `src/admin/pengajuan/services/admin-pengajuan-query.service.ts`, `src/admin/admin.module.ts`, `src/app.module.ts`, `FRONTEND_INTEGRATION.md`.
- **Impact:** Dashboard returns all 6 stats cards. List endpoint has `meta` pagination. CSV export is Excel-compatible (UTF-8 BOM). Frontend integration documented in `FRONTEND_INTEGRATION.md`. Postman collection updated.
