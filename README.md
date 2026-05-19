# Layanan Fasilitasi Lembaga Budaya DIY

Frontend web untuk layanan pengajuan fasilitasi kegiatan dan sarana prasarana lembaga budaya DIY. Aplikasi dibangun dengan Next.js App Router dan terhubung ke backend Sibudaya melalui API proxy internal.

## Ringkasan Fitur

- Landing page layanan fasilitasi lembaga budaya DIY.
- Login, register, verifikasi email, lupa password, dan reset password.
- Dashboard user untuk melihat ringkasan pengajuan, mengajukan fasilitasi, memantau status, dan mengelola profil.
- Dashboard admin untuk monitoring pengajuan, detail status, riwayat fasilitasi, lembaga budaya, pengaturan akun, dan pengaturan fasilitasi.
- Form pengajuan 3 langkah dengan penyimpanan draft sementara di browser.
- Preview file terlindungi melalui request terautentikasi, bukan akses langsung ke folder upload.
- Tracking kunjungan web melalui endpoint analytics backend.

## Tech Stack

- Next.js `16.1.6` (App Router)
- React `19.2.3`
- TypeScript `5`
- Tailwind CSS `4`
- React Hook Form + Zod
- Zustand
- ESLint `9`
- Playwright untuk e2e test

## Prasyarat

- Node.js `>= 20`
- Node.js lokal yang dipakai saat konfigurasi Docker ini dibuat: `v22.22.2`
- pnpm `10.11.0` atau npm `10.9.7`
- Docker Desktop atau Docker Engine jika ingin menjalankan lewat container
- Backend Sibudaya aktif dan bisa diakses dari frontend

## Instalasi

Install dependency:

```bash
pnpm install
```

Alternatif jika memakai npm:

```bash
npm install
```

## Environment Variables

Buat file `.env.local` di root proyek.

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
INTERNAL_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_API_PROXY_BASE=/api/v1
NEXT_PUBLIC_AUTH_USE_API=true
```

| Variable | Wajib | Default | Fungsi |
|---|---:|---|---|
| `NEXT_PUBLIC_API_URL` | Ya | `http://103.247.8.141/api/v1` | Base URL backend untuk request server-side dan fallback proxy. |
| `INTERNAL_API_URL` | Tidak | kosong | Base URL internal yang dicoba lebih dulu oleh `proxy.ts` saat validasi session server-side. |
| `NEXT_PUBLIC_API_PROXY_BASE` | Tidak | `/api/v1` | Base URL API yang dipakai browser. Request diteruskan oleh route handler Next.js. |
| `NEXT_PUBLIC_AUTH_USE_API` | Tidak | `true` | Jika `false`, sebagian flow auth memakai mode lokal untuk development. |

Catatan: `next.config.ts` menetapkan `basePath` aplikasi ke `/sibudaya`. Helper `withBasePath()` akan menambahkan prefix ini untuk route internal dan proxy API di browser.

## Base Path

Project ini menggunakan base path tetap:

```text
/sibudaya
```

Konfigurasi ada di `next.config.ts`:

```ts
const APP_BASE_PATH = "/sibudaya";
```

Dampaknya:

- URL aplikasi lokal adalah `http://localhost:3000/sibudaya`.
- Route internal seperti `/login` diakses browser sebagai `/sibudaya/login`.
- API proxy browser seperti `/api/v1/auth/login` diakses sebagai `/sibudaya/api/v1/auth/login`.
- Helper `app/lib/base-path.ts` dipakai untuk menambahkan base path saat membuat URL manual.

## Menjalankan Development Server

```bash
pnpm run dev
```

Akses aplikasi di:

```text
http://localhost:3000/sibudaya
```

Jika memakai npm:

```bash
npm run dev
```

## Scripts

| Script | Fungsi |
|---|---|
| `pnpm run dev` | Menjalankan Next.js dev server di port `3000`. |
| `pnpm run build` | Membuat production build. |
| `pnpm run start` | Menjalankan production server di port `3000`. |
| `pnpm run lint` | Menjalankan ESLint. |
| `pnpm run test:e2e` | Menjalankan Playwright test. |
| `pnpm run test:e2e:headed` | Menjalankan Playwright test dengan browser terlihat. |
| `pnpm run test:e2e:ui` | Membuka Playwright UI mode. |

## Struktur Direktori Utama

```text
app/
  api/
    v1/[...path]/route.ts          # proxy API utama untuk browser
    backend/[...path]/route.ts     # proxy API kompatibilitas
  auth/
    reset-password/                # alias route reset password
    verify-email/                  # alias route verifikasi email
  components/
    auth/                          # komponen layout auth
    home/                          # komponen landing page
    page-visit-tracker.tsx         # tracker kunjungan web
  dashboard/
    admin/                         # dashboard dan halaman admin
    ajukan-fasilitasi/             # wizard pengajuan fasilitasi
    components/                    # sidebar, topbar, forms, status UI
    my-profile/                    # profil user/lembaga
    status/                        # detail/status pengajuan user
  lib/
    api.ts                         # API client, auth, admin, lembaga, pengajuan
    api-config.ts                  # konfigurasi base URL API
    auth-context.tsx               # AuthProvider + useAuth
    auth-guard.tsx                 # guard role di sisi client
    base-path.ts                   # helper basePath /sibudaya
    diy-wilayah.ts                 # data wilayah DIY
    file-url.ts                    # helper URL/file terlindungi
proxy.ts                           # validasi route dashboard + security headers
public/figma/                      # asset visual dari desain
tests/                             # Playwright e2e tests
```

## Arsitektur API

Browser tidak langsung memakai URL backend eksternal. Request browser diarahkan ke route internal:

```text
/sibudaya/api/v1/*
```

Route handler `app/api/v1/[...path]/route.ts` meneruskan request ke backend dari `getPrimaryApiBase()`. Untuk server-side, urutan kandidat base URL ada di `app/lib/api-config.ts`:

1. `INTERNAL_API_URL` jika diminta oleh caller.
2. `NEXT_PUBLIC_API_URL`.
3. Default `http://103.247.8.141/api/v1`.

`apiFetch` di `app/lib/api.ts` menangani parsing response, cookie/token, retry refresh token saat `401`, dan normalisasi error.

## Autentikasi

Endpoint auth yang dipakai frontend:

- `POST /auth/login`
- `POST /auth/register`
- `POST /auth/verify-email`
- `GET /auth/me`
- `POST /auth/refresh`
- `POST /auth/logout`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`

Alur utama:

- Login sukses mengarahkan admin/superadmin ke `/dashboard/admin`, dan user ke `/dashboard`.
- Register mengirim data lembaga dan kepala lembaga ke backend, lalu menampilkan alur verifikasi email.
- Verifikasi email tersedia di `/verify-email` dan `/auth/verify-email`.
- Reset password tersedia di `/reset-password` dan `/auth/reset-password`.
- Session dashboard divalidasi server-side oleh `proxy.ts` dengan cookie `access_token`; jika perlu, refresh memakai `refresh_token`.

## Route Aplikasi

Public:

- `/`
- `/login`
- `/register`
- `/verify-email`
- `/auth/verify-email`
- `/reset-password`
- `/auth/reset-password`

User dashboard:

- `/dashboard`
- `/dashboard/my-profile`
- `/dashboard/ajukan-fasilitasi`
- `/dashboard/ajukan-fasilitasi/form`
- `/dashboard/ajukan-fasilitasi/form/step-2`
- `/dashboard/ajukan-fasilitasi/form/step-3`
- `/dashboard/status/[id]`
- `/dashboard/status/selesai`

Admin dashboard:

- `/dashboard/admin`
- `/dashboard/admin/status/[id]`
- `/dashboard/admin/lembaga-budaya`
- `/dashboard/admin/riwayat-fasilitasi`
- `/dashboard/admin/pengaturan-fasilitasi`
- `/dashboard/admin/pengaturan-akun`

Semua route di atas berjalan di bawah base path `/sibudaya` saat diakses dari browser.

## Fitur Penting

### Dashboard User

- Menampilkan ringkasan status pengajuan.
- Menampilkan CTA pengajuan fasilitasi.
- Mengambil data awal dari server wrapper lalu meneruskan ke client component untuk interaksi.
- Menyediakan akses profil dan notifikasi dari layout dashboard.

### Form Pengajuan

- Step 1: identitas lembaga, NIK, paket/jenis fasilitasi.
- Step 2: detail kegiatan dan alamat kegiatan.
- Step 3: rekening, dana, proposal, dokumen, dan submit final.
- Draft antarlangkah disimpan lewat store browser agar data tidak hilang saat berpindah step.

### Dashboard Admin

- Monitoring pengajuan dan statistik dashboard.
- Detail status pengajuan dengan timeline dan aksi status.
- Riwayat fasilitasi.
- Daftar/detail lembaga budaya.
- Pengaturan fasilitasi dan akun admin.

### File Terlindungi

Frontend tidak mengandalkan akses langsung `/uploads/...`. File yang butuh otorisasi dibuka melalui helper di `app/lib/file-url.ts` agar request membawa session/token yang benar.

### Analytics Kunjungan Web

`app/components/page-visit-tracker.tsx` mengirim event ke:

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

Tracker memakai `navigator.sendBeacon()` jika tersedia, lalu fallback ke `fetch(..., { keepalive: true })`.

## Build Production

```bash
pnpm run build
pnpm run start
```

Production tetap diakses dengan base path:

```text
http://localhost:3000/sibudaya
```

## Docker

Dockerfile project ini memakai image `node:22-alpine`, pnpm `10.11.0`, dan output standalone Next.js. Konfigurasi standalone ada di `next.config.ts`:

```ts
output: "standalone";
```

Build image:

```powershell
docker build `
  --build-arg NEXT_PUBLIC_API_URL=http://103.247.8.141/api/v1 `
  --build-arg NEXT_PUBLIC_API_PROXY_BASE=/api/v1 `
  --build-arg NEXT_PUBLIC_AUTH_USE_API=true `
  -t sibudaya-frontend .
```

Jalankan container:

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

Akses aplikasi:

```text
http://localhost:3000/sibudaya
```

Catatan penting:

- Variabel `NEXT_PUBLIC_*` dibaca saat build Next.js, jadi ubah `--build-arg` dan build ulang image jika target backend browser berubah.
- `INTERNAL_API_URL` dibaca saat runtime oleh server/proxy Next.js, jadi bisa diganti lewat `docker run -e`.
- File `.env.local` tidak disalin ke image karena sudah dikecualikan oleh `.dockerignore`.

## Troubleshooting

### Halaman dashboard kembali ke login

Periksa:

- Cookie `access_token` dan `refresh_token` tersedia dari backend.
- `NEXT_PUBLIC_API_URL` atau `INTERNAL_API_URL` mengarah ke backend yang benar.
- Endpoint `GET /auth/me` mengembalikan user yang valid.
- Endpoint `POST /auth/refresh` mengembalikan `access_token` saat access token kedaluwarsa.

### Request API browser gagal

Periksa:

- Browser memanggil `/sibudaya/api/v1/...`, bukan langsung ke host backend.
- `NEXT_PUBLIC_API_PROXY_BASE` tetap `/api/v1` kecuali memang ada kebutuhan khusus.
- Route handler proxy tidak menerima error `502` dari backend target.

### Verifikasi email atau reset password 404

Pastikan URL frontend memakai base path:

```text
http://localhost:3000/sibudaya/verify-email
http://localhost:3000/sibudaya/reset-password
```

### File sertifikat, KTP, atau proposal tidak bisa dibuka

Periksa:

- Frontend memakai helper file terlindungi, bukan link `/uploads/...`.
- Backend `/files/:category/:filename` mengizinkan user/admin yang sedang login.
- Token/session masih valid saat request file dilakukan.

## Konvensi Kode

- Path alias: `@/*` mengarah ke root proyek.
- Komponen interaktif memakai `"use client"`.
- Styling memakai Tailwind utility classes.
- Font utama memakai Inter dari `next/font/google`.
- Untuk route/link internal, gunakan helper base path jika URL dibangun manual.
- Jaga contract API tetap mengikuti backend dan `postman_collection.json` saat ada perubahan endpoint.
