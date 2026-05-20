<div align="center">

# Sibudaya Frontend

### Layanan Fasilitasi Lembaga Budaya DIY

Frontend web untuk pengajuan fasilitasi kegiatan dan sarana prasarana lembaga budaya DIY. Aplikasi dibangun dengan **Next.js App Router**, **TypeScript**, **Tailwind CSS**, dan terhubung ke backend Sibudaya melalui **API proxy internal**.

<br />

<img src="https://img.shields.io/badge/Next.js-16.1.6-black?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js" />
<img src="https://img.shields.io/badge/React-19.2.3-61DAFB?style=for-the-badge&logo=react&logoColor=111111" alt="React" />
<img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
<img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />

<br />

<img src="https://img.shields.io/badge/Node.js-%3E%3D20-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js" />
<img src="https://img.shields.io/badge/pnpm-10.11.0-F69220?style=flat-square&logo=pnpm&logoColor=white" alt="pnpm" />
<img src="https://img.shields.io/badge/ESLint-9-4B32C3?style=flat-square&logo=eslint&logoColor=white" alt="ESLint" />
<img src="https://img.shields.io/badge/Playwright-E2E-45BA4B?style=flat-square&logo=playwright&logoColor=white" alt="Playwright" />
<img src="https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker" />
<img src="https://img.shields.io/badge/Base_Path-%2Fsibudaya-8B5CF6?style=flat-square" alt="Base Path" />

<br />
<br />

<a href="#overview"><strong>Overview</strong></a> ·
<a href="#features"><strong>Features</strong></a> ·
<a href="#tech-stack"><strong>Tech Stack</strong></a> ·
<a href="#quick-start"><strong>Quick Start</strong></a> ·
<a href="#architecture"><strong>Architecture</strong></a> ·
<a href="#security-guidelines"><strong>Security</strong></a> ·
<a href="#troubleshooting"><strong>Troubleshooting</strong></a>

</div>

---

## Overview

**Sibudaya Frontend** adalah aplikasi web untuk mendukung layanan fasilitasi lembaga budaya DIY. Aplikasi ini menyediakan alur pengajuan fasilitasi, monitoring status, manajemen profil lembaga, serta dashboard admin untuk pengelolaan data dan proses verifikasi.

Aplikasi menggunakan base path tetap:

```text
/sibudaya
```

URL lokal aplikasi:

```text
http://localhost:3000/sibudaya
```

---

## Features

<table>
  <tr>
    <td width="50%">
      <h3>User Lembaga Budaya</h3>
      <ul>
        <li>Registrasi dan verifikasi email.</li>
        <li>Login, lupa password, dan reset password.</li>
        <li>Dashboard ringkasan pengajuan.</li>
        <li>Wizard pengajuan fasilitasi 3 langkah.</li>
        <li>Draft pengajuan tersimpan sementara di browser.</li>
        <li>Monitoring status dan detail pengajuan.</li>
        <li>Manajemen profil lembaga budaya.</li>
      </ul>
    </td>
    <td width="50%">
      <h3>Admin dan Superadmin</h3>
      <ul>
        <li>Monitoring statistik pengajuan.</li>
        <li>Detail status dan timeline fasilitasi.</li>
        <li>Riwayat fasilitasi.</li>
        <li>Manajemen data lembaga budaya.</li>
        <li>Pengaturan fasilitasi.</li>
        <li>Pengaturan akun admin.</li>
        <li>Akses file terlindungi melalui request terautentikasi.</li>
      </ul>
    </td>
  </tr>
</table>

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | **Next.js `16.1.6` App Router** |
| UI Library | **React `19.2.3`** |
| Language | **TypeScript `5`** |
| Styling | **Tailwind CSS `4`** |
| Form and Validation | **React Hook Form**, **Zod** |
| State Management | **Zustand** |
| Linting | **ESLint `9`** |
| E2E Testing | **Playwright** |
| Runtime | **Node.js `>= 20`** |
| Package Manager | **pnpm `10.11.0`** or **npm `10.9.7`** |
| Containerization | **Docker**, **Next.js standalone output** |

---

## Quick Start

### 1. Clone repository

```bash
git clone <repository-url>
cd <project-directory>
```

### 2. Install dependencies

Rekomendasi package manager:

```bash
pnpm install
```

Alternatif:

```bash
npm install
```

### 3. Configure environment

Buat file `.env.local` di root project.

```bash
cp .env.example .env.local
```

Jika `.env.example` belum tersedia, buat `.env.local` secara manual:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
INTERNAL_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_API_PROXY_BASE=/api/v1
NEXT_PUBLIC_AUTH_USE_API=true
```

### 4. Run development mode

```bash
pnpm run dev
```

Buka aplikasi:

```text
http://localhost:3000/sibudaya
```

---

## Environment Variables

| Variable | Required | Example | Description |
|---|:---:|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | `http://localhost:3001/api/v1` | Base URL backend untuk request server-side dan fallback proxy. Karena memakai prefix `NEXT_PUBLIC_`, nilai ini dapat terbaca di bundle browser saat build. |
| `INTERNAL_API_URL` | No | `http://localhost:3001/api/v1` | Base URL yang diprioritaskan oleh `proxy.ts` saat validasi session di runtime Next.js. |
| `NEXT_PUBLIC_API_PROXY_BASE` | No | `/api/v1` | Base URL API yang dipakai browser. Request diteruskan oleh route handler Next.js. |
| `NEXT_PUBLIC_AUTH_USE_API` | No | `true` | Jika `false`, sebagian flow auth dapat memakai mode lokal untuk development. |

### Environment rules

- Jangan commit file `.env.local`, `.env`, atau file environment lain yang berisi nilai asli.
- Jangan simpan username, password, token, secret key, private key, atau credentials admin di repository.
- Gunakan `.env.example` hanya untuk placeholder, bukan nilai sensitif.
- Gunakan `NEXT_PUBLIC_*` hanya untuk nilai yang aman terlihat di browser.
- Rebuild aplikasi jika nilai `NEXT_PUBLIC_*` berubah.

Contoh `.env.example` yang aman untuk repository:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
INTERNAL_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_API_PROXY_BASE=/api/v1
NEXT_PUBLIC_AUTH_USE_API=true
```

---

## Base Path

Project memakai base path tetap di `next.config.ts`:

```ts
const APP_BASE_PATH = "/sibudaya";
```

Dampak ke routing:

| Internal Route | Browser URL |
|---|---|
| `/` | `/sibudaya` |
| `/login` | `/sibudaya/login` |
| `/dashboard` | `/sibudaya/dashboard` |
| `/api/v1/auth/login` | `/sibudaya/api/v1/auth/login` |

Gunakan helper `app/lib/base-path.ts` ketika membuat URL manual agar route tetap konsisten.

---

## Available Scripts

| Command | Description |
|---|---|
| `pnpm run dev` | Menjalankan Next.js development mode di port `3000`. |
| `pnpm run build` | Membuat build aplikasi. |
| `pnpm run start` | Menjalankan hasil build di port `3000`. |
| `pnpm run lint` | Menjalankan ESLint. |
| `pnpm run test:e2e` | Menjalankan Playwright end-to-end test. |
| `pnpm run test:e2e:headed` | Menjalankan Playwright test dengan browser terlihat. |
| `pnpm run test:e2e:ui` | Membuka Playwright UI mode. |

Recommended validation sebelum merge:

```bash
pnpm run lint
pnpm run build
pnpm run test:e2e
```

---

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
proxy.ts                           # Dashboard validation and security headers
public/figma/                      # Visual assets from design
tests/                             # Playwright e2e tests
```

---

## Application Routes

Semua route berikut diakses melalui prefix `/sibudaya` saat dibuka dari browser.

### Public Routes

| Route | Description |
|---|---|
| `/` | Landing page. |
| `/login` | Login user/admin. |
| `/register` | Registrasi lembaga budaya. |
| `/verify-email` | Verifikasi email. |
| `/auth/verify-email` | Alias verifikasi email. |
| `/reset-password` | Reset password. |
| `/auth/reset-password` | Alias reset password. |

### User Dashboard Routes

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

### Admin Dashboard Routes

| Route | Description |
|---|---|
| `/dashboard/admin` | Dashboard utama admin. |
| `/dashboard/admin/status/[id]` | Detail status pengajuan. |
| `/dashboard/admin/lembaga-budaya` | Data lembaga budaya. |
| `/dashboard/admin/riwayat-fasilitasi` | Riwayat fasilitasi. |
| `/dashboard/admin/pengaturan-fasilitasi` | Pengaturan fasilitasi. |
| `/dashboard/admin/pengaturan-akun` | Pengaturan akun admin. |

---

## Architecture

### API Proxy Pattern

Browser tidak memanggil backend secara langsung. Semua request browser diarahkan ke proxy internal Next.js:

```text
/sibudaya/api/v1/*
```

Kemudian diteruskan oleh route handler:

```text
app/api/v1/[...path]/route.ts
```

```mermaid
flowchart LR
  A[Browser Client] -->|/sibudaya/api/v1/*| B[Next.js Route Handler]
  B --> C[getPrimaryApiBase]
  C --> D{Base URL Priority}
  D -->|1| E[INTERNAL_API_URL]
  D -->|2| F[NEXT_PUBLIC_API_URL]
  E --> G[Sibudaya Backend]
  F --> G
```

### API Client Responsibility

File utama API client:

```text
app/lib/api.ts
```

`apiFetch` bertanggung jawab untuk:

- Membuat request ke backend atau proxy.
- Parsing response.
- Mengelola cookie atau token.
- Retry refresh token saat response `401`.
- Normalisasi error agar konsisten di UI.

---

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
| `POST` | `/auth/forgot-password` | Request lupa password. |
| `POST` | `/auth/reset-password` | Reset password. |

```mermaid
sequenceDiagram
  participant U as User
  participant F as Frontend
  participant P as Next.js Proxy
  participant B as Backend

  U->>F: Login via /sibudaya/login
  F->>P: POST /sibudaya/api/v1/auth/login
  P->>B: POST /auth/login
  B-->>P: Auth response
  P-->>F: Auth response
  F->>F: Redirect by role

  alt Admin / Superadmin
    F->>U: /sibudaya/dashboard/admin
  else User biasa
    F->>U: /sibudaya/dashboard
  end
```

Route dashboard divalidasi oleh `proxy.ts` menggunakan cookie `access_token`. Jika access token kedaluwarsa, sistem mencoba refresh menggunakan `refresh_token`. Jika session tidak valid, user diarahkan kembali ke login.

---

## Submission Flow

Wizard pengajuan fasilitasi terdiri dari 3 langkah:

| Step | Scope | Data Utama |
|---|---|---|
| Step 1 | Identitas dan jenis fasilitasi | Data lembaga, NIK, paket/jenis fasilitasi. |
| Step 2 | Detail kegiatan | Nama kegiatan, jadwal, lokasi, alamat kegiatan. |
| Step 3 | Dokumen dan finalisasi | Rekening, dana, proposal, dokumen, submit final. |

Draft antarlangkah disimpan sementara di browser menggunakan store client-side agar data tidak hilang saat user berpindah step.

---

## Protected File Access

Frontend tidak mengandalkan direct public URL seperti:

```text
/uploads/...
```

File yang membutuhkan otorisasi dibuka melalui helper:

```text
app/lib/file-url.ts
```

Tujuannya:

- Memastikan request file membawa session atau token valid.
- Menghindari akses langsung ke file sensitif.
- Menjaga authorization tetap dikendalikan backend.

Backend endpoint file, misalnya `/files/:category/:filename`, harus tetap memvalidasi hak akses user/admin yang sedang login.

---

## Analytics Tracking

Komponen tracker:

```text
app/components/page-visit-tracker.tsx
```

Endpoint event:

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

---

## Testing

| Test Command | Description |
|---|---|
| `pnpm run test:e2e` | Menjalankan seluruh Playwright e2e test. |
| `pnpm run test:e2e:headed` | Menjalankan test dengan browser terlihat. |
| `pnpm run test:e2e:ui` | Membuka Playwright UI mode. |

Minimal check sebelum merge:

```bash
pnpm run lint
pnpm run build
pnpm run test:e2e
```

---

## Build and Run

```bash
pnpm run build
pnpm run start
```

Akses lokal:

```text
http://localhost:3000/sibudaya
```

---

## Docker Local Usage

Dockerfile project menggunakan:

- `node:22-alpine`
- `pnpm 10.11.0`
- Next.js standalone output

Konfigurasi standalone:

```ts
output: "standalone";
```

### Build image

```bash
docker build \
  --build-arg NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1 \
  --build-arg NEXT_PUBLIC_API_PROXY_BASE=/api/v1 \
  --build-arg NEXT_PUBLIC_AUTH_USE_API=true \
  -t sibudaya-frontend .
```

### Run container

```bash
docker run --rm \
  --name sibudaya-frontend \
  -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1 \
  -e INTERNAL_API_URL=http://localhost:3001/api/v1 \
  -e NEXT_PUBLIC_API_PROXY_BASE=/api/v1 \
  -e NEXT_PUBLIC_AUTH_USE_API=true \
  sibudaya-frontend
```

Akses container secara lokal:

```text
http://localhost:3000/sibudaya
```

Catatan Docker:

> [!IMPORTANT]
> Variable `NEXT_PUBLIC_*` dibaca saat build Next.js. Jika nilainya berubah, build ulang image.

> [!NOTE]
> File `.env.local` tidak disalin ke image karena dikecualikan oleh `.dockerignore`.

---

## Security Guidelines

- Jangan menyimpan credentials admin di repository, README, seed file publik, commit history, issue, atau pull request.
- Jangan menyimpan password, token, secret key, private key, session cookie, atau API key di repository.
- Jangan menulis IP publik, hostname server, path server, atau detail infrastruktur internal di README.
- Gunakan placeholder untuk konfigurasi sensitif, misalnya `<backend-url>`, `<token>`, atau `<secret>`.
- Gunakan `.env.example` hanya untuk contoh struktur variable.
- Pastikan `.env.local`, `.env`, dan file environment sensitif sudah masuk `.gitignore`.
- Lakukan rotasi credentials jika ada secret yang pernah ter-commit.

Contoh `.gitignore` yang disarankan:

```gitignore
.env
.env.*
!.env.example
```

---

## Troubleshooting

### Dashboard selalu kembali ke login

Kemungkinan penyebab:

- Cookie `access_token` atau `refresh_token` tidak tersimpan.
- `NEXT_PUBLIC_API_URL` atau `INTERNAL_API_URL` mengarah ke backend yang salah.
- Endpoint `GET /auth/me` tidak mengembalikan user valid.
- Endpoint `POST /auth/refresh` gagal mengembalikan access token baru.

Langkah pengecekan:

```bash
curl -i http://localhost:3001/api/v1/auth/me
```

Periksa juga browser DevTools:

```text
Application > Cookies
```

### Request API browser gagal

Pastikan browser memanggil API melalui proxy aplikasi:

```text
/sibudaya/api/v1/...
```

Bukan langsung ke backend URL dari component UI.

Jika response `502`, periksa apakah backend target dari `NEXT_PUBLIC_API_URL` atau `INTERNAL_API_URL` dapat diakses dari environment lokal.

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
- Token atau session masih valid saat request file dilakukan.

### Perubahan environment tidak terbaca

Jika variable diawali `NEXT_PUBLIC_`, lakukan build ulang:

```bash
pnpm run build
```

Jika berjalan di Docker, build ulang image:

```bash
docker build -t sibudaya-frontend .
```

---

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

---

## Pull Request Checklist

Sebelum merge, pastikan:

- [ ] `pnpm run lint` berhasil.
- [ ] `pnpm run build` berhasil.
- [ ] E2E test relevan berhasil dijalankan.
- [ ] Tidak ada secret, credentials, atau file `.env.local` yang ikut ter-commit.
- [ ] Tidak ada IP publik, hostname server, atau detail infrastruktur internal di dokumentasi.
- [ ] Route manual sudah memperhitungkan base path `/sibudaya`.
- [ ] Perubahan API sudah sesuai dengan contract backend.
- [ ] Fitur yang menyentuh file protected tetap menggunakan helper file terautentikasi.

---

<div align="center">

**Sibudaya Frontend**

Layanan digital fasilitasi lembaga budaya DIY.

Built with Next.js, TypeScript, and Tailwind CSS.

</div>
