# Sibudaya Frontend — Layanan Fasilitasi Lembaga Budaya DIY

Frontend web untuk layanan pengajuan fasilitasi kegiatan serta sarana dan prasarana lembaga budaya DIY. Aplikasi dibangun menggunakan **Next.js App Router** dan berkomunikasi dengan backend Sibudaya melalui **API proxy internal** agar request browser tidak langsung menuju backend eksternal.

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Base Path](#base-path)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [Application Routes](#application-routes)
- [Architecture](#architecture)
- [Authentication Flow](#authentication-flow)
- [Protected File Access](#protected-file-access)
- [Analytics Tracking](#analytics-tracking)
- [Testing](#testing)
- [Production Build](#production-build)
- [Docker Deployment](#docker-deployment)
- [Troubleshooting](#troubleshooting)
- [Code Conventions](#code-conventions)

## Overview

Sibudaya Frontend menyediakan antarmuka untuk dua kelompok pengguna utama:

1. **User lembaga budaya**  
   Mengajukan fasilitasi, memantau status pengajuan, melengkapi data lembaga, dan mengelola profil.

2. **Admin atau superadmin**  
   Memantau pengajuan, mengelola status fasilitasi, melihat riwayat, mengelola data lembaga budaya, serta melakukan konfigurasi akun dan pengaturan fasilitasi.

Aplikasi berjalan dengan base path tetap `/sibudaya`, sehingga seluruh route aplikasi dan API proxy harus diakses melalui prefix tersebut ketika dijalankan dari browser.

## Key Features

- Landing page layanan fasilitasi lembaga budaya DIY.
- Login, register, verifikasi email, lupa password, dan reset password.
- Dashboard user untuk ringkasan pengajuan, pengajuan fasilitasi, monitoring status, dan profil.
- Dashboard admin untuk monitoring pengajuan, detail status, riwayat fasilitasi, data lembaga budaya, pengaturan akun, dan pengaturan fasilitasi.
- Wizard pengajuan 3 langkah dengan draft sementara di browser.
- Preview file terlindungi melalui request terautentikasi.
- Tracking kunjungan web melalui endpoint analytics backend.
- API proxy internal agar browser tidak langsung mengakses backend eksternal.

## Tech Stack

| Category | Technology |
|---|---|
| Framework | Next.js `16.1.6` App Router |
| UI Library | React `19.2.3` |
| Language | TypeScript `5` |
| Styling | Tailwind CSS `4` |
| Form Validation | React Hook Form, Zod |
| State Management | Zustand |
| Linting | ESLint `9` |
| E2E Testing | Playwright |
| Runtime | Node.js `>= 20` |
| Package Manager | pnpm `10.11.0` or npm `10.9.7` |
| Container | Docker, Next.js standalone output |

## Prerequisites

Pastikan environment lokal sudah memiliki:

- Node.js `>= 20`.
- pnpm `10.11.0` atau npm `10.9.7`.
- Docker Desktop atau Docker Engine jika ingin menjalankan aplikasi melalui container.
- Backend Sibudaya aktif dan dapat diakses dari frontend.

> Catatan: konfigurasi Docker terakhir dibuat menggunakan Node.js lokal `v22.22.2`.

## Getting Started

### 1. Clone repository

```bash
git clone <repository-url>
cd <project-directory>
```

### 2. Install dependencies

Disarankan menggunakan pnpm:

```bash
pnpm install
```

Alternatif menggunakan npm:

```bash
npm install
```

### 3. Configure environment variables

Buat file `.env.local` di root project:

```bash
cp .env.example .env.local
```

Jika file `.env.example` belum tersedia, gunakan template berikut:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
INTERNAL_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_API_PROXY_BASE=/api/v1
NEXT_PUBLIC_AUTH_USE_API=true
```

### 4. Run development server

```bash
pnpm run dev
```

Akses aplikasi melalui:

```text
http://localhost:3000/sibudaya
```

Jika menggunakan npm:

```bash
npm run dev
```

## Environment Variables

| Variable | Required | Default | Description |
|---|---:|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | `http://103.247.8.141/api/v1` | Base URL backend untuk request server-side dan fallback proxy. Karena memakai prefix `NEXT_PUBLIC_`, nilai ini akan ikut masuk ke bundle browser saat build. |
| `INTERNAL_API_URL` | No | Empty | Base URL internal yang diprioritaskan oleh `proxy.ts` saat validasi session server-side. Cocok digunakan untuk komunikasi antar-service di Docker atau VPS. |
| `NEXT_PUBLIC_API_PROXY_BASE` | No | `/api/v1` | Base URL API yang digunakan browser. Request akan diteruskan oleh route handler Next.js. |
| `NEXT_PUBLIC_AUTH_USE_API` | No | `true` | Jika `false`, sebagian flow auth dapat memakai mode lokal untuk kebutuhan development. |

### Environment best practices

- Jangan commit file `.env.local` ke repository.
- Simpan nilai production di secret manager, environment VPS, atau konfigurasi deployment platform.
- Gunakan `NEXT_PUBLIC_*` hanya untuk nilai yang aman terlihat di browser.
- Jika target backend browser berubah, rebuild aplikasi karena variable `NEXT_PUBLIC_*` dibaca saat build.
- Untuk runtime server/proxy, gunakan `INTERNAL_API_URL` agar target backend dapat diganti tanpa rebuild image.

## Base Path

Project menggunakan base path tetap:

```text
/sibudaya
```

Konfigurasi berada di `next.config.ts`:

```ts
const APP_BASE_PATH = "/sibudaya";
```

Dampaknya:

| Internal Route | Browser URL |
|---|---|
| `/` | `/sibudaya` |
| `/login` | `/sibudaya/login` |
| `/dashboard` | `/sibudaya/dashboard` |
| `/api/v1/auth/login` | `/sibudaya/api/v1/auth/login` |

Gunakan helper `app/lib/base-path.ts` ketika membuat URL manual agar route tetap konsisten dengan base path aplikasi.

## Available Scripts

| Script | Description |
|---|---|
| `pnpm run dev` | Menjalankan Next.js development server di port `3000`. |
| `pnpm run build` | Membuat production build. |
| `pnpm run start` | Menjalankan production server di port `3000`. |
| `pnpm run lint` | Menjalankan ESLint. |
| `pnpm run test:e2e` | Menjalankan Playwright end-to-end test. |
| `pnpm run test:e2e:headed` | Menjalankan Playwright test dengan browser terlihat. |
| `pnpm run test:e2e:ui` | Membuka Playwright UI mode. |

## Project Structure

```text
app/
  api/
    v1/[...path]/route.ts          # Main browser API proxy
    backend/[...path]/route.ts     # Compatibility API proxy
  auth/
    reset-password/                # Reset password route alias
    verify-email/                  # Email verification route alias
  components/
    auth/                          # Authentication layout components
    home/                          # Landing page components
    page-visit-tracker.tsx         # Page visit tracker
  dashboard/
    admin/                         # Admin dashboard pages
    ajukan-fasilitasi/             # Facilitation submission wizard
    components/                    # Sidebar, topbar, form, and status UI
    my-profile/                    # User and institution profile
    status/                        # User submission status pages
  lib/
    api.ts                         # API client and domain API modules
    api-config.ts                  # API base URL configuration
    auth-context.tsx               # AuthProvider and useAuth hook
    auth-guard.tsx                 # Client-side role guard
    base-path.ts                   # /sibudaya base path helper
    diy-wilayah.ts                 # DIY region data
    file-url.ts                    # Protected file URL helper
proxy.ts                           # Dashboard route validation and security headers
public/figma/                      # Visual assets from design
 tests/                            # Playwright e2e tests
```

## Application Routes

Semua route berikut diakses menggunakan prefix `/sibudaya` dari browser.

### Public routes

| Route | Description |
|---|---|
| `/` | Landing page. |
| `/login` | Login user/admin. |
| `/register` | Registrasi lembaga budaya. |
| `/verify-email` | Verifikasi email. |
| `/auth/verify-email` | Alias verifikasi email. |
| `/reset-password` | Reset password. |
| `/auth/reset-password` | Alias reset password. |

### User dashboard routes

| Route | Description |
|---|---|
| `/dashboard` | Dashboard utama user. |
| `/dashboard/my-profile` | Profil user atau lembaga. |
| `/dashboard/ajukan-fasilitasi` | Halaman awal pengajuan fasilitasi. |
| `/dashboard/ajukan-fasilitasi/form` | Form pengajuan step 1. |
| `/dashboard/ajukan-fasilitasi/form/step-2` | Form pengajuan step 2. |
| `/dashboard/ajukan-fasilitasi/form/step-3` | Form pengajuan step 3. |
| `/dashboard/status/[id]` | Detail status pengajuan user. |
| `/dashboard/status/selesai` | Halaman status selesai. |

### Admin dashboard routes

| Route | Description |
|---|---|
| `/dashboard/admin` | Dashboard utama admin. |
| `/dashboard/admin/status/[id]` | Detail status pengajuan. |
| `/dashboard/admin/lembaga-budaya` | Data lembaga budaya. |
| `/dashboard/admin/riwayat-fasilitasi` | Riwayat fasilitasi. |
| `/dashboard/admin/pengaturan-fasilitasi` | Pengaturan fasilitasi. |
| `/dashboard/admin/pengaturan-akun` | Pengaturan akun admin. |

## Architecture

### API proxy pattern

Browser tidak memanggil backend eksternal secara langsung. Semua request browser diarahkan ke route internal:

```text
/sibudaya/api/v1/*
```

Kemudian route handler berikut meneruskan request ke backend:

```text
app/api/v1/[...path]/route.ts
```

Base URL backend diambil melalui `getPrimaryApiBase()` dari:

```text
app/lib/api-config.ts
```

Urutan kandidat base URL server-side:

1. `INTERNAL_API_URL`, jika diminta oleh caller.
2. `NEXT_PUBLIC_API_URL`.
3. Default `http://103.247.8.141/api/v1`.

### API client

File utama API client berada di:

```text
app/lib/api.ts
```

Tanggung jawab `apiFetch`:

- Membuat request ke backend/proxy.
- Menangani parsing response.
- Mengelola cookie atau token.
- Melakukan refresh token saat response `401`.
- Menormalisasi error agar konsisten digunakan di UI.

## Authentication Flow

Endpoint auth yang digunakan frontend:

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/auth/login` | Login user/admin. |
| `POST` | `/auth/register` | Registrasi user dan lembaga. |
| `POST` | `/auth/verify-email` | Verifikasi email. |
| `GET` | `/auth/me` | Mengambil user aktif. |
| `POST` | `/auth/refresh` | Refresh access token. |
| `POST` | `/auth/logout` | Logout. |
| `POST` | `/auth/forgot-password` | Mengirim request lupa password. |
| `POST` | `/auth/reset-password` | Reset password. |

Alur utama:

1. User login melalui `/login`.
2. Backend mengembalikan session/token melalui cookie atau response sesuai implementasi backend.
3. User dengan role `admin` atau `superadmin` diarahkan ke `/dashboard/admin`.
4. User biasa diarahkan ke `/dashboard`.
5. Route dashboard divalidasi oleh `proxy.ts` menggunakan cookie `access_token`.
6. Jika access token kedaluwarsa, sistem mencoba refresh menggunakan `refresh_token`.
7. Jika session tidak valid, user diarahkan kembali ke login.

## Protected File Access

Frontend tidak mengandalkan direct public URL seperti:

```text
/uploads/...
```

File yang membutuhkan otorisasi harus dibuka melalui helper:

```text
app/lib/file-url.ts
```

Tujuannya:

- Memastikan request file membawa session/token yang valid.
- Menghindari akses langsung ke file sensitif.
- Menjaga authorization tetap dikendalikan backend.

Pastikan backend endpoint file, misalnya `/files/:category/:filename`, memvalidasi hak akses user/admin yang sedang login.

## Analytics Tracking

Komponen tracker berada di:

```text
app/components/page-visit-tracker.tsx
```

Event dikirim ke endpoint:

```text
/api/v1/analytics/visit
```

Payload minimal:

```json
{
  "path": "/dashboard",
  "visitor_id": "generated-client-id"
}
```

Strategi pengiriman:

1. Menggunakan `navigator.sendBeacon()` jika tersedia.
2. Fallback ke `fetch()` dengan opsi `keepalive: true`.

## Testing

Jalankan e2e test:

```bash
pnpm run test:e2e
```

Jalankan e2e test dengan browser terlihat:

```bash
pnpm run test:e2e:headed
```

Buka Playwright UI mode:

```bash
pnpm run test:e2e:ui
```

Best practice sebelum merge:

```bash
pnpm run lint
pnpm run build
pnpm run test:e2e
```

## Production Build

Buat production build:

```bash
pnpm run build
```

Jalankan production server:

```bash
pnpm run start
```

Akses aplikasi:

```text
http://localhost:3000/sibudaya
```

## Docker Deployment

Dockerfile menggunakan:

- Base image `node:22-alpine`.
- pnpm `10.11.0`.
- Next.js standalone output.

Konfigurasi standalone berada di `next.config.ts`:

```ts
output: "standalone";
```

### Build image

PowerShell:

```powershell
docker build `
  --build-arg NEXT_PUBLIC_API_URL=http://103.247.8.141/api/v1 `
  --build-arg NEXT_PUBLIC_API_PROXY_BASE=/api/v1 `
  --build-arg NEXT_PUBLIC_AUTH_USE_API=true `
  -t sibudaya-frontend .
```

Bash:

```bash
docker build \
  --build-arg NEXT_PUBLIC_API_URL=http://103.247.8.141/api/v1 \
  --build-arg NEXT_PUBLIC_API_PROXY_BASE=/api/v1 \
  --build-arg NEXT_PUBLIC_AUTH_USE_API=true \
  -t sibudaya-frontend .
```

### Run container

PowerShell:

```powershell
docker run --rm `
  --name sibudaya-frontend `
  -p 3000:3000 `
  -e NEXT_PUBLIC_API_URL=http://103.247.8.141/api/v1 `
  -e INTERNAL_API_URL=http://103.247.8.141/api/v1 `
  -e NEXT_PUBLIC_API_PROXY_BASE=/api/v1 `
  -e NEXT_PUBLIC_AUTH_USE_API=true `
  sibudaya-frontend
```

Bash:

```bash
docker run --rm \
  --name sibudaya-frontend \
  -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL=http://103.247.8.141/api/v1 \
  -e INTERNAL_API_URL=http://103.247.8.141/api/v1 \
  -e NEXT_PUBLIC_API_PROXY_BASE=/api/v1 \
  -e NEXT_PUBLIC_AUTH_USE_API=true \
  sibudaya-frontend
```

Akses aplikasi:

```text
http://localhost:3000/sibudaya
```

### Docker notes

- Variable `NEXT_PUBLIC_*` dibaca saat build Next.js. Jika nilainya berubah, build ulang image.
- Variable server-side seperti `INTERNAL_API_URL` dapat diganti saat runtime menggunakan `docker run -e`.
- File `.env.local` tidak disalin ke image karena dikecualikan oleh `.dockerignore`.

## Troubleshooting

### Dashboard selalu kembali ke login

Kemungkinan penyebab:

- Cookie `access_token` atau `refresh_token` tidak tersimpan.
- `NEXT_PUBLIC_API_URL` atau `INTERNAL_API_URL` mengarah ke backend yang salah.
- Endpoint `GET /auth/me` tidak mengembalikan user valid.
- Endpoint `POST /auth/refresh` gagal mengembalikan access token baru.

Langkah pengecekan:

```bash
curl -i <backend-url>/auth/me
```

Periksa juga tab **Application > Cookies** di browser DevTools.

### Request API browser gagal

Pastikan browser memanggil API melalui proxy aplikasi:

```text
/sibudaya/api/v1/...
```

Bukan langsung ke backend:

```text
http://<backend-host>/api/v1/...
```

Jika response `502`, periksa apakah backend target dari `NEXT_PUBLIC_API_URL` atau `INTERNAL_API_URL` dapat diakses dari server Next.js.

### Verifikasi email atau reset password 404

Gunakan URL dengan base path:

```text
http://localhost:3000/sibudaya/verify-email
http://localhost:3000/sibudaya/reset-password
```

Atau alias:

```text
http://localhost:3000/sibudaya/auth/verify-email
http://localhost:3000/sibudaya/auth/reset-password
```

### File sertifikat, KTP, atau proposal tidak bisa dibuka

Periksa:

- Frontend menggunakan helper file terlindungi dari `app/lib/file-url.ts`.
- Link tidak langsung mengarah ke `/uploads/...`.
- Backend file endpoint mengizinkan user/admin yang sedang login.
- Token/session masih valid saat request file dilakukan.

### Perubahan environment tidak terbaca

Jika variable diawali `NEXT_PUBLIC_`, lakukan build ulang:

```bash
pnpm run build
```

Jika berjalan di Docker, build ulang image:

```bash
docker build -t sibudaya-frontend .
```

## Code Conventions

- Gunakan TypeScript untuk seluruh file aplikasi.
- Gunakan path alias `@/*` untuk import dari root project.
- Tambahkan directive `"use client"` hanya pada komponen yang membutuhkan state, event handler, browser API, atau hook client-side.
- Gunakan Tailwind utility classes untuk styling.
- Gunakan Inter dari `next/font/google` sebagai font utama.
- Gunakan helper `withBasePath()` atau utilitas di `app/lib/base-path.ts` untuk URL internal yang dibuat manual.
- Jaga contract API tetap sinkron dengan backend dan `postman_collection.json`.
- Hindari hardcoded backend URL di component; gunakan API client atau konfigurasi environment.
- Pastikan setiap perubahan flow penting diuji dengan lint, build, dan e2e test yang relevan.

## Recommended Pull Request Checklist

Sebelum merge, pastikan:

- [ ] `pnpm run lint` berhasil.
- [ ] `pnpm run build` berhasil.
- [ ] E2E test relevan berhasil dijalankan.
- [ ] Tidak ada secret atau file `.env.local` yang ikut ter-commit.
- [ ] Route manual sudah memperhitungkan base path `/sibudaya`.
- [ ] Perubahan API sudah sesuai dengan contract backend.
- [ ] Fitur yang menyentuh file protected tetap menggunakan helper file terautentikasi.
