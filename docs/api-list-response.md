# API List dan Contoh Response JSON

Dokumen ini merangkum endpoint yang tersedia dan contoh response JSON sukses berdasarkan implementasi controller saat ini.

## Informasi Umum

- Base path API: `/api/v1`
- Auth yang dipakai: JWT Bearer Token (untuk endpoint protected)
- Format response error global (umum):

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Pesan error",
  "path": "/api/v1/...",
  "timestamp": "2026-04-17T12:00:00.000Z"
}
```

---

## 1) App

### API List

| Method | Endpoint         | Auth | Role   |
| ------ | ---------------- | ---- | ------ |
| GET    | `/api/v1/`       | No   | Public |
| GET    | `/api/v1/health` | No   | Public |

### Contoh Response JSON

#### GET /api/v1/

```json
"Hello World!"
```

#### GET /api/v1/health

```json
{
  "status": "ok",
  "uptime": 10234.12,
  "timestamp": "2026-04-17T12:00:00.000Z"
}
```

---

## 2) Auth

### API List

| Method | Endpoint                        | Auth                           | Role               |
| ------ | ------------------------------- | ------------------------------ | ------------------ |
| POST   | `/api/v1/auth/register`         | No                             | Public             |
| POST   | `/api/v1/auth/login`            | No                             | Public             |
| POST   | `/api/v1/auth/refresh`          | No (body/cookie refresh token) | Public             |
| POST   | `/api/v1/auth/forgot-password`  | No                             | Public             |
| POST   | `/api/v1/auth/reset-password`   | No                             | Public             |
| POST   | `/api/v1/auth/logout`           | Optional cookie                | Public             |
| GET    | `/api/v1/auth/me`               | Yes                            | Authenticated      |
| PATCH  | `/api/v1/auth/me`               | Yes                            | Authenticated      |
| GET    | `/api/v1/auth/admin-only`       | Yes                            | ADMIN, SUPER_ADMIN |
| GET    | `/api/v1/auth/super-admin-only` | Yes                            | SUPER_ADMIN        |

### Contoh Response JSON

#### POST /api/v1/auth/register

```json
{
  "access_token": "jwt_access_token",
  "refresh_token": "jwt_refresh_token"
}
```

#### POST /api/v1/auth/login

```json
{
  "access_token": "jwt_access_token",
  "refresh_token": "jwt_refresh_token"
}
```

#### POST /api/v1/auth/refresh

```json
{
  "access_token": "new_jwt_access_token",
  "refresh_token": "new_jwt_refresh_token"
}
```

#### POST /api/v1/auth/forgot-password

```json
{
  "message": "Reset password token generated",
  "reset_token": "reset_token_value"
}
```

#### POST /api/v1/auth/reset-password

```json
{
  "message": "Password berhasil direset"
}
```

#### POST /api/v1/auth/logout

```json
{
  "message": "Logout berhasil"
}
```

#### GET /api/v1/auth/me

```json
{
  "user_id": "uuid",
  "email": "user@mail.com",
  "role": "USER",
  "nama": "Nama User"
}
```

#### PATCH /api/v1/auth/me

```json
{
  "user_id": "uuid",
  "email": "user@mail.com",
  "nama": "Nama Baru",
  "telepon": "08123456789"
}
```

#### GET /api/v1/auth/admin-only

```json
{
  "message": "Selamat datang Admin, admin@mail.com",
  "role": "ADMIN"
}
```

#### GET /api/v1/auth/super-admin-only

```json
{
  "message": "Halo Super Admin, superadmin@mail.com"
}
```

---

## 3) Fasilitasi (Public)

### API List

| Method | Endpoint                           | Auth | Role   |
| ------ | ---------------------------------- | ---- | ------ |
| GET    | `/api/v1/fasilitasi/jenis-lembaga` | No   | Public |
| GET    | `/api/v1/fasilitasi`               | No   | Public |
| GET    | `/api/v1/fasilitasi/:id/paket`     | No   | Public |

### Contoh Response JSON

#### GET /api/v1/fasilitasi/jenis-lembaga

```json
[
  {
    "jenis_lembaga_id": 1,
    "nama": "Sanggar"
  }
]
```

#### GET /api/v1/fasilitasi

```json
[
  {
    "jenis_fasilitasi_id": 1,
    "nama": "Pentas",
    "paket": [
      {
        "paket_id": "uuid",
        "nama_paket": "Paket A"
      }
    ]
  }
]
```

#### GET /api/v1/fasilitasi/:id/paket

```json
[
  {
    "paket_id": "uuid",
    "nama_paket": "Paket A",
    "kuota": 10
  }
]
```

---

## 4) Lembaga

### API List

| Method | Endpoint                            | Auth | Role          |
| ------ | ----------------------------------- | ---- | ------------- |
| POST   | `/api/v1/lembaga`                   | Yes  | Authenticated |
| GET    | `/api/v1/lembaga/me`                | Yes  | Authenticated |
| PATCH  | `/api/v1/lembaga/me`                | Yes  | Authenticated |
| POST   | `/api/v1/lembaga/me/sertifikat-nik` | Yes  | Authenticated |

### Contoh Response JSON

#### POST /api/v1/lembaga

```json
{
  "lembaga_id": "uuid",
  "nama_lembaga": "Sanggar Kencana",
  "alamat": "Denpasar",
  "user_id": "uuid-user"
}
```

#### GET /api/v1/lembaga/me

```json
{
  "lembaga_id": "uuid",
  "nama_lembaga": "Sanggar Kencana",
  "jenis_lembaga_id": 1,
  "sertifikat_nik": {
    "file_path": "uploads/sertifikat/sertifikat-123.pdf",
    "nomor": "NIK-001"
  }
}
```

#### PATCH /api/v1/lembaga/me

```json
{
  "lembaga_id": "uuid",
  "nama_lembaga": "Sanggar Kencana Update",
  "alamat": "Denpasar Barat"
}
```

#### POST /api/v1/lembaga/me/sertifikat-nik

```json
{
  "message": "Sertifikat NIK berhasil diunggah",
  "file_path": "uploads/sertifikat/sertifikat-456.pdf"
}
```

---

## 5) Pengajuan (User)

### API List

| Method | Endpoint                              | Auth | Role |
| ------ | ------------------------------------- | ---- | ---- |
| POST   | `/api/v1/pengajuan/pentas`            | Yes  | USER |
| POST   | `/api/v1/pengajuan/hibah`             | Yes  | USER |
| GET    | `/api/v1/pengajuan`                   | Yes  | USER |
| GET    | `/api/v1/pengajuan/:id`               | Yes  | USER |
| POST   | `/api/v1/pengajuan/:id/laporan`       | Yes  | USER |
| PATCH  | `/api/v1/pengajuan/:id/revisi/pentas` | Yes  | USER |
| PATCH  | `/api/v1/pengajuan/:id/revisi/hibah`  | Yes  | USER |
| PATCH  | `/api/v1/pengajuan/:id/batal`         | Yes  | USER |

### Contoh Response JSON

#### POST /api/v1/pengajuan/pentas

```json
{
  "pengajuan_id": "uuid",
  "jenis_fasilitasi_id": 1,
  "status": "DALAM_PROSES",
  "status_pemeriksaan": "DALAM_PROSES"
}
```

#### POST /api/v1/pengajuan/hibah

```json
{
  "pengajuan_id": "uuid",
  "jenis_fasilitasi_id": 2,
  "status": "DALAM_PROSES",
  "status_pemeriksaan": "DALAM_PROSES"
}
```

#### GET /api/v1/pengajuan

```json
[
  {
    "pengajuan_id": "uuid",
    "jenis_fasilitasi_id": 1,
    "status": "DALAM_PROSES",
    "judul_kegiatan": "Pentas Seni"
  }
]
```

#### GET /api/v1/pengajuan/:id

```json
{
  "pengajuan_id": "uuid",
  "status": "DALAM_PROSES",
  "status_pemeriksaan": "DISETUJUI",
  "timeline": [
    {
      "step": "PEMERIKSAAN",
      "status": "COMPLETED"
    }
  ]
}
```

#### POST /api/v1/pengajuan/:id/laporan

```json
{
  "laporan_id": "uuid",
  "pengajuan_id": "uuid",
  "status": "DALAM_PROSES",
  "file_laporan": "uploads/laporan/laporan-123.pdf"
}
```

#### PATCH /api/v1/pengajuan/:id/revisi/pentas

```json
{
  "pengajuan_id": "uuid",
  "status": "DALAM_PROSES",
  "status_pemeriksaan": "DALAM_PROSES"
}
```

#### PATCH /api/v1/pengajuan/:id/revisi/hibah

```json
{
  "pengajuan_id": "uuid",
  "status": "DALAM_PROSES",
  "status_pemeriksaan": "DALAM_PROSES"
}
```

#### PATCH /api/v1/pengajuan/:id/batal

```json
{
  "pengajuan_id": "uuid",
  "status": "DITOLAK",
  "catatan_pemeriksaan": "Dibatalkan oleh pemohon"
}
```

---

## 6) Notifikasi

### API List

| Method | Endpoint                        | Auth | Role          |
| ------ | ------------------------------- | ---- | ------------- |
| GET    | `/api/v1/notifikasi`            | Yes  | Authenticated |
| PATCH  | `/api/v1/notifikasi/:id/baca`   | Yes  | Authenticated |
| PATCH  | `/api/v1/notifikasi/baca-semua` | Yes  | Authenticated |

### Contoh Response JSON

#### GET /api/v1/notifikasi

```json
{
  "total": 2,
  "data": [
    {
      "id": "uuid",
      "judul": "Pengajuan disetujui",
      "pesan": "Pengajuan Anda lolos tahap pemeriksaan.",
      "dibaca": false,
      "created_at": "2026-04-17T09:00:00.000Z"
    }
  ]
}
```

#### PATCH /api/v1/notifikasi/:id/baca

```json
{
  "message": "Notifikasi berhasil ditandai sebagai dibaca.",
  "data": {
    "id": "uuid",
    "dibaca": true,
    "tanggal_dibaca": "2026-04-17T10:00:00.000Z"
  }
}
```

#### PATCH /api/v1/notifikasi/baca-semua

```json
{
  "message": "Semua notifikasi telah ditandai sebagai dibaca.",
  "jumlah": 5
}
```

---

## 7) Files (Protected Download)

### API List

| Method | Endpoint                            | Auth | Role                                    |
| ------ | ----------------------------------- | ---- | --------------------------------------- |
| GET    | `/api/v1/files/:category/:filename` | Yes  | Authenticated (dengan akses file valid) |

### Contoh Response JSON

#### GET /api/v1/files/:category/:filename

```json
{
  "note": "Jika valid, endpoint mengembalikan binary file. Jika tidak valid, response error JSON global."
}
```

---

## 8) Admin - Fasilitasi

### API List

| Method | Endpoint                                                   | Auth | Role               |
| ------ | ---------------------------------------------------------- | ---- | ------------------ |
| GET    | `/api/v1/admin/fasilitasi/jenis-lembaga`                   | Yes  | ADMIN, SUPER_ADMIN |
| POST   | `/api/v1/admin/fasilitasi/jenis-lembaga`                   | Yes  | ADMIN, SUPER_ADMIN |
| PATCH  | `/api/v1/admin/fasilitasi/jenis-lembaga/:jenis_lembaga_id` | Yes  | ADMIN, SUPER_ADMIN |
| DELETE | `/api/v1/admin/fasilitasi/jenis-lembaga/:jenis_lembaga_id` | Yes  | ADMIN, SUPER_ADMIN |
| GET    | `/api/v1/admin/fasilitasi`                                 | Yes  | ADMIN, SUPER_ADMIN |
| GET    | `/api/v1/admin/fasilitasi/:jenis_id/kuota`                 | Yes  | ADMIN, SUPER_ADMIN |
| POST   | `/api/v1/admin/fasilitasi/:jenis_id/kuota`                 | Yes  | ADMIN, SUPER_ADMIN |
| PATCH  | `/api/v1/admin/fasilitasi/kuota/:paket_id`                 | Yes  | ADMIN, SUPER_ADMIN |
| DELETE | `/api/v1/admin/fasilitasi/kuota/:paket_id`                 | Yes  | ADMIN, SUPER_ADMIN |
| POST   | `/api/v1/admin/fasilitasi/:jenis_id/paket`                 | Yes  | ADMIN, SUPER_ADMIN |
| PATCH  | `/api/v1/admin/fasilitasi/paket/:paket_id`                 | Yes  | ADMIN, SUPER_ADMIN |
| DELETE | `/api/v1/admin/fasilitasi/paket/:paket_id`                 | Yes  | ADMIN, SUPER_ADMIN |
| POST   | `/api/v1/admin/fasilitasi/:jenis_id/template/proposal`     | Yes  | ADMIN, SUPER_ADMIN |
| POST   | `/api/v1/admin/fasilitasi/:jenis_id/template/laporan`      | Yes  | ADMIN, SUPER_ADMIN |

### Contoh Response JSON

#### GET /api/v1/admin/fasilitasi/jenis-lembaga

```json
[
  {
    "jenis_lembaga_id": 1,
    "nama": "Sanggar"
  }
]
```

#### POST /api/v1/admin/fasilitasi/jenis-lembaga

```json
{
  "jenis_lembaga_id": 3,
  "nama": "Komunitas"
}
```

#### PATCH /api/v1/admin/fasilitasi/jenis-lembaga/:jenis_lembaga_id

```json
{
  "jenis_lembaga_id": 3,
  "nama": "Komunitas Seni"
}
```

#### DELETE /api/v1/admin/fasilitasi/jenis-lembaga/:jenis_lembaga_id

```json
{
  "message": "Jenis lembaga berhasil dihapus"
}
```

#### GET /api/v1/admin/fasilitasi

```json
[
  {
    "jenis_fasilitasi_id": 1,
    "nama": "Pentas",
    "paket": []
  }
]
```

#### GET /api/v1/admin/fasilitasi/:jenis_id/kuota

```json
[
  {
    "paket_id": "uuid",
    "kuota": 10
  }
]
```

#### POST /api/v1/admin/fasilitasi/:jenis_id/kuota

```json
{
  "paket_id": "uuid",
  "kuota": 15
}
```

#### PATCH /api/v1/admin/fasilitasi/kuota/:paket_id

```json
{
  "paket_id": "uuid",
  "kuota": 20
}
```

#### DELETE /api/v1/admin/fasilitasi/kuota/:paket_id

```json
{
  "message": "Kuota berhasil dihapus"
}
```

#### POST /api/v1/admin/fasilitasi/:jenis_id/paket

```json
{
  "paket_id": "uuid",
  "nama_paket": "Paket Premium"
}
```

#### PATCH /api/v1/admin/fasilitasi/paket/:paket_id

```json
{
  "paket_id": "uuid",
  "nama_paket": "Paket Premium Update"
}
```

#### DELETE /api/v1/admin/fasilitasi/paket/:paket_id

```json
{
  "message": "Paket berhasil dihapus"
}
```

#### POST /api/v1/admin/fasilitasi/:jenis_id/template/proposal

```json
{
  "message": "Template proposal berhasil diunggah",
  "file_path": "uploads/template/proposal-template.pdf"
}
```

#### POST /api/v1/admin/fasilitasi/:jenis_id/template/laporan

```json
{
  "message": "Template laporan berhasil diunggah",
  "file_path": "uploads/template/laporan-template.pdf"
}
```

---

## 9) Admin - Pengajuan

### API List

| Method | Endpoint                                                   | Auth | Role               |
| ------ | ---------------------------------------------------------- | ---- | ------------------ |
| GET    | `/api/v1/admin/pengajuan/dashboard`                        | Yes  | ADMIN, SUPER_ADMIN |
| GET    | `/api/v1/admin/pengajuan/statistik/paket`                  | Yes  | ADMIN, SUPER_ADMIN |
| GET    | `/api/v1/admin/pengajuan/export/csv`                       | Yes  | ADMIN, SUPER_ADMIN |
| GET    | `/api/v1/admin/pengajuan`                                  | Yes  | ADMIN, SUPER_ADMIN |
| GET    | `/api/v1/admin/pengajuan/:id`                              | Yes  | ADMIN, SUPER_ADMIN |
| PATCH  | `/api/v1/admin/pengajuan/:id/setujui`                      | Yes  | ADMIN, SUPER_ADMIN |
| PATCH  | `/api/v1/admin/pengajuan/:id/tolak`                        | Yes  | ADMIN, SUPER_ADMIN |
| POST   | `/api/v1/admin/pengajuan/:id/survey`                       | Yes  | ADMIN, SUPER_ADMIN |
| PATCH  | `/api/v1/admin/pengajuan/:id/survey/selesai`               | Yes  | ADMIN, SUPER_ADMIN |
| PATCH  | `/api/v1/admin/pengajuan/:id/survey/tolak`                 | Yes  | ADMIN, SUPER_ADMIN |
| POST   | `/api/v1/admin/pengajuan/:id/surat-persetujuan`            | Yes  | ADMIN, SUPER_ADMIN |
| PATCH  | `/api/v1/admin/pengajuan/:id/surat-persetujuan/konfirmasi` | Yes  | ADMIN, SUPER_ADMIN |
| PATCH  | `/api/v1/admin/pengajuan/:id/laporan/setujui`              | Yes  | ADMIN, SUPER_ADMIN |
| PATCH  | `/api/v1/admin/pengajuan/:id/laporan/tolak`                | Yes  | ADMIN, SUPER_ADMIN |
| PATCH  | `/api/v1/admin/pengajuan/:id/timeline/status`              | Yes  | ADMIN, SUPER_ADMIN |
| POST   | `/api/v1/admin/pengajuan/:id/pencairan`                    | Yes  | ADMIN, SUPER_ADMIN |
| PATCH  | `/api/v1/admin/pengajuan/:id/pencairan/selesai`            | Yes  | ADMIN, SUPER_ADMIN |
| POST   | `/api/v1/admin/pengajuan/:id/pengiriman`                   | Yes  | ADMIN, SUPER_ADMIN |

### Contoh Response JSON

#### GET /api/v1/admin/pengajuan/dashboard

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
  "daftar_terbaru": []
}
```

#### GET /api/v1/admin/pengajuan/statistik/paket

```json
{
  "total_disetujui": 150,
  "total_ditolak": 15,
  "breakdown_per_paket": [
    {
      "paket_id": "uuid",
      "nama_paket": "Pentas Seni",
      "jenis_fasilitasi": "Fasilitasi Pentas",
      "jumlah_disetujui": 90
    }
  ]
}
```

#### GET /api/v1/admin/pengajuan/export/csv

```
(Mengembalikan file download dengan format CSV)
```

#### GET /api/v1/admin/pengajuan

```json
{
  "data": [
    {
      "pengajuan_id": "uuid",
      "jenis_fasilitasi_id": 1,
      "status": "DALAM_PROSES"
    }
  ],
  "meta": {
    "total": 210,
    "page": 1,
    "limit": 10,
    "total_pages": 21
  }
}
```

#### GET /api/v1/admin/pengajuan/:id

```json
{
  "pengajuan_id": "uuid",
  "status": "DALAM_PROSES",
  "status_pemeriksaan": "DISETUJUI",
  "timeline": []
}
```

#### PATCH /api/v1/admin/pengajuan/:id/setujui

```json
{
  "pengajuan_id": "uuid",
  "status_pemeriksaan": "DISETUJUI",
  "catatan_pemeriksaan": "Lolos pemeriksaan"
}
```

#### PATCH /api/v1/admin/pengajuan/:id/tolak

```json
{
  "pengajuan_id": "uuid",
  "status_pemeriksaan": "DITOLAK",
  "catatan_pemeriksaan": "Dokumen tidak lengkap"
}
```

#### POST /api/v1/admin/pengajuan/:id/survey

```json
{
  "pengajuan_id": "uuid",
  "tanggal_survey": "2026-04-20T00:00:00.000Z",
  "status": "DALAM_PROSES"
}
```

#### PATCH /api/v1/admin/pengajuan/:id/survey/selesai

```json
{
  "message": "Survey lapangan selesai"
}
```

#### PATCH /api/v1/admin/pengajuan/:id/survey/tolak

```json
{
  "message": "Survey lapangan ditolak dan pengajuan dihentikan"
}
```

#### POST /api/v1/admin/pengajuan/:id/surat-persetujuan

```json
{
  "pengajuan_id": "uuid",
  "file_path": "uploads/surat/surat-123.pdf",
  "status": "DALAM_PROSES"
}
```

#### PATCH /api/v1/admin/pengajuan/:id/surat-persetujuan/konfirmasi

```json
{
  "pengajuan_id": "uuid",
  "status": "SELESAI"
}
```

#### PATCH /api/v1/admin/pengajuan/:id/laporan/setujui

```json
{
  "message": "Laporan disetujui"
}
```

#### PATCH /api/v1/admin/pengajuan/:id/laporan/tolak

```json
{
  "message": "Laporan ditolak"
}
```

#### PATCH /api/v1/admin/pengajuan/:id/timeline/status

```json
{
  "pengajuan_id": "uuid",
  "status": "DALAM_PROSES",
  "status_pemeriksaan": "DISETUJUI"
}
```

#### POST /api/v1/admin/pengajuan/:id/pencairan

```json
{
  "pengajuan_id": "uuid",
  "bukti_transfer": "uploads/pencairan/transfer-123.pdf",
  "status": "DALAM_PROSES"
}
```

#### PATCH /api/v1/admin/pengajuan/:id/pencairan/selesai

```json
{
  "message": "Pencairan dana selesai"
}
```

#### POST /api/v1/admin/pengajuan/:id/pengiriman

```json
{
  "pengajuan_id": "uuid",
  "bukti_pengiriman": "uploads/pengiriman/kirim-123.pdf",
  "status": "SELESAI"
}
```

---

## 10) Admin - Pengaturan Akun

### API List

| Method | Endpoint                                                       | Auth | Role        |
| ------ | -------------------------------------------------------------- | ---- | ----------- |
| GET    | `/api/v1/admin/pengaturan-akun/admins`                         | Yes  | SUPER_ADMIN |
| GET    | `/api/v1/admin/pengaturan-akun/admins/summary`                 | Yes  | SUPER_ADMIN |
| GET    | `/api/v1/admin/pengaturan-akun/admins/:user_id`                | Yes  | SUPER_ADMIN |
| POST   | `/api/v1/admin/pengaturan-akun/admins`                         | Yes  | SUPER_ADMIN |
| PATCH  | `/api/v1/admin/pengaturan-akun/admins/:user_id`                | Yes  | SUPER_ADMIN |
| PATCH  | `/api/v1/admin/pengaturan-akun/admins/:user_id/reset-password` | Yes  | SUPER_ADMIN |
| DELETE | `/api/v1/admin/pengaturan-akun/admins/:user_id`                | Yes  | SUPER_ADMIN |

### Contoh Response JSON

#### GET /api/v1/admin/pengaturan-akun/admins

```json
[
  {
    "user_id": "uuid",
    "email": "admin1@mail.com",
    "role": "ADMIN",
    "is_active": true
  }
]
```

#### GET /api/v1/admin/pengaturan-akun/admins/summary

```json
{
  "total_admin": 10,
  "aktif": 8,
  "nonaktif": 2
}
```

#### GET /api/v1/admin/pengaturan-akun/admins/:user_id

```json
{
  "user_id": "uuid",
  "email": "admin1@mail.com",
  "nama": "Admin Satu",
  "role": "ADMIN"
}
```

#### POST /api/v1/admin/pengaturan-akun/admins

```json
{
  "user_id": "uuid",
  "email": "adminbaru@mail.com",
  "role": "ADMIN"
}
```

#### PATCH /api/v1/admin/pengaturan-akun/admins/:user_id

```json
{
  "user_id": "uuid",
  "email": "adminupdate@mail.com",
  "role": "ADMIN",
  "is_active": true
}
```

#### PATCH /api/v1/admin/pengaturan-akun/admins/:user_id/reset-password

```json
{
  "message": "Password admin berhasil direset"
}
```

#### DELETE /api/v1/admin/pengaturan-akun/admins/:user_id

```json
{
  "message": "Akun admin berhasil dihapus"
}
```

---

## 11) Analytics (Public)

### API List

| Method | Endpoint | Auth | Role |
| --- | --- | --- | --- |
| POST | `/api/v1/analytics/visit` | No | Public |

### Contoh Response JSON

#### POST /api/v1/analytics/visit

**Request Body:**

```json
{
  "path": "/dashboard/admin",
  "visitor_id": "7d6a1d62-3f47-4a80-a76c-d60a9ed35e4f"
}
```

`visitor_id` bersifat opsional untuk kompatibilitas client lama. Jika tidak dikirim, backend memakai fallback dari IP dan user agent.

```
(Mengembalikan 204 No Content)
```
