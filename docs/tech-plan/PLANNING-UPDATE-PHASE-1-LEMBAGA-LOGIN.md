# PLANNING: Sibudaya Backend - Phase 1 Update

## Login berbasis Lembaga Budaya + Manajemen Kepala Lembaga

**Status**: Siap untuk konfirmasi implementasi  
**Tanggal**: Mei 2026  
**Tujuan**: Update sistem login berbasis NIK Lembaga Budaya + data kepala lembaga terpisah

---

## 1. Overview Perubahan Sistem

### 1.1 Ringkasan Perubahan

Sistem akan beralih dari login berbasis email user biasa menjadi login berbasis **NIK Lembaga Budaya** (identitas unik lembaga). Setiap lembaga akan memiliki:

- **Data Lembaga**: NIK lembaga (string), nama lembaga, no HP, email, masa berlaku (tanggal akhir), file sertifikat
- **Data Kepala Lembaga**: NIK KTP (16 digit), nama depan, nama belakang, file KTP (PDF/JPG)
- **Akun Login**: 1 akun per lembaga (NIK Lembaga + password)

### 1.2 Perubahan Penting

- Lembaga dapat edit profile secara mandiri untuk field non-kritis
- Data kritis (NIK lembaga, nomor terkait legalitas, file sertifikat, masa berlaku) hanya bisa diubah oleh admin
- Email menggunakan **Resend** (sudah implemented)
- **Riwayat & Daftar Pengajuan**: 2 halaman terpisah (bukan tab gabung)

---

## 2. Data Model & Schema Changes

### 2.1 NIK Lembaga Budaya (String)

- NIK lembaga disimpan sebagai **string** (tanpa format baku yang dipaksa sistem)
- Tetap unik per lembaga
- Masa berlaku disimpan sebagai tanggal akhir (`masa_berlaku_sampai`)

### 2.2 Database Schema Changes

#### **NEW TABLE: `kepala_lembaga`**

Identitas ketua/kepala lembaga budaya (orang/person).

```sql
CREATE TABLE kepala_lembaga (
  kepala_id UUID PRIMARY KEY DEFAULT uuid(),
  lembaga_id UUID UNIQUE NOT NULL REFERENCES lembaga_budaya(lembaga_id) ON DELETE CASCADE,

  -- Identitas
  nik_ktp VARCHAR(16) UNIQUE NOT NULL,          -- NIK KTP (16 digit)
  nama_depan VARCHAR(100) NOT NULL,
  nama_belakang VARCHAR(100) NOT NULL,

  -- File
  file_ktp VARCHAR(255) NOT NULL,               -- path upload KTP (PDF/JPG)

  -- Verification
  status_verifikasi VARCHAR(20) DEFAULT 'PENDING',  -- PENDING, VERIFIED, REJECTED
  catatan_verifikasi TEXT,

  -- Timestamp
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);
```

#### **UPDATE TABLE: `lembaga_budaya`**

Tambah kolom untuk support NIK lembaga login + data lembaga lengkap.

```sql
ALTER TABLE lembaga_budaya ADD COLUMN
  nik_lembaga VARCHAR(100) UNIQUE NOT NULL,     -- disimpan sebagai string
  masa_berlaku_sampai DATE,
  sertifikat_file VARCHAR(255),                 -- upload sertifikat
  no_hp VARCHAR(20),
  email VARCHAR(255),
  status_verifikasi VARCHAR(20) DEFAULT 'VERIFIED',  -- untuk track profile edit
  catatan_verifikasi TEXT,
  updated_at TIMESTAMP DEFAULT now();
```

#### **UPDATE TABLE: `users`**

Support dual login (email untuk admin, NIK untuk lembaga).

```sql
ALTER TABLE users ADD COLUMN
  nik_lembaga VARCHAR(50),              -- untuk login lembaga; NULL jika admin
  login_type VARCHAR(20) DEFAULT 'EMAIL'; -- EMAIL | NIK_LEMBAGA

-- Unique constraint conditional
CREATE UNIQUE INDEX idx_nik_lembaga_unique
  ON users(nik_lembaga)
  WHERE login_type = 'NIK_LEMBAGA' AND nik_lembaga IS NOT NULL;
```

### 2.3 Enum/Constants Baru

```typescript
enum VerificationStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
}

enum LembagaStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
}

enum LoginType {
  EMAIL = 'EMAIL',
  NIK_LEMBAGA = 'NIK_LEMBAGA',
}

enum ProfileUpdateField {
  ALAMAT = 'ALAMAT',
  NO_HP = 'NO_HP',
  NOMOR_REKENING = 'NOMOR_REKENING',
  NAMA_BANK = 'NAMA_BANK',
  NAMA_PEMEGANG_REKENING = 'NAMA_PEMEGANG_REKENING',
  KEPALA_NAMA_DEPAN = 'KEPALA_NAMA_DEPAN',
  KEPALA_NAMA_BELAKANG = 'KEPALA_NAMA_BELAKANG',
  KEPALA_FILE_KTP = 'KEPALA_FILE_KTP',
}
```

### 2.4 Relationship Diagram

```
users (role: SUPERADMIN / ADMIN)
  ├─ email (UNIQUE)
  ├─ password_hash
  ├─ login_type: EMAIL
  └─ role: SUPERADMIN | ADMIN

users (role: LEMBAGA)
  ├─ nik_lembaga (UNIQUE) ← NIK Lembaga Budaya
  ├─ password_hash
  ├─ login_type: NIK_LEMBAGA
  ├─ role: LEMBAGA
  └─ FOREIGN KEY user_id → users.user_id

lembaga_budaya
  ├─ nik_lembaga (UNIQUE) ← login identifier
  ├─ nama_lembaga, alamat, no_hp, email
  ├─ sertifikat_file
  ├─ masa_berlaku_sampai
  ├─ status_verifikasi (PENDING, VERIFIED, REJECTED)
  ├─ FOREIGN KEY user_id → users.user_id
  └─ 1:1 → kepala_lembaga

kepala_lembaga
  ├─ nik_ktp (NIK KTP 16 digit)
  ├─ nama_depan, nama_belakang
  ├─ file_ktp (upload KTP PDF/JPG)
  ├─ status_verifikasi (PENDING, VERIFIED, REJECTED)
  └─ FOREIGN KEY lembaga_id → lembaga_budaya.lembaga_id
```

---

## 3. Fitur Detail Berdasarkan Role

### 3.1 SUPER ADMIN

#### 3.1.1 Management Akun Lembaga

```
GET /admin/lembaga                      # List semua akun lembaga
  - Filter: status (ACTIVE, INACTIVE, SUSPENDED), jenis_lembaga
  - Response: [{ nik_lembaga, nama_lembaga, status, created_at, ... }]

GET /admin/lembaga/:nik_lembaga         # Detail akun lembaga
  - Response: { lembaga, kepala_lembaga, verification_status }

POST /admin/lembaga/:nik_lembaga/reset-password
  - Body: {}
  - Action: Generate reset token, kirim email ke lembaga
  - Response: { message, reset_link }

PATCH /admin/lembaga/:nik_lembaga/status
  - Body: { status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' }
  - Action: Update status akun

POST /admin/lembaga/:nik_lembaga/verify
  - Body: { verification_status: 'VERIFIED' | 'REJECTED', catatan: string }
  - Action: Verify/reject kepala lembaga + sertifikat
```

#### 3.1.2 Master Data CRUD (Jenis Lembaga, Kuota, Fasilitasi, Template)

```
CRUD /admin/jenis-lembaga
CRUD /admin/kuota-fasilitasi
CRUD /admin/jenis-fasilitasi
POST /admin/template-proposal (upload file)
POST /admin/template-laporan (upload file)
POST /admin/panduan-pengajuan (upload file)
CRUD /admin/administrator           # Kelola user admin
```

#### 3.1.3 Dashboard Analytics

```
GET /admin/dashboard/analytics
  - Response: {
      total_visitor: number,
      total_lembaga: number,
      total_pengajuan: number,
      pengajuan_by_status: { DALAM_PROSES, DITOLAK, SELESAI },
      pengajuan_by_jenis: { PENTAS, HIBAH },
      top_jenis_kesenian: [...]
    }
```

#### 3.1.4 CRUD Administrator

```
CRUD /admin/administrator
  - POST: Buat akun admin baru
  - GET: List admin
  - PATCH: Update admin profile
  - DELETE: Hapus admin
```

### 3.2 ADMIN

#### 3.2.1 Dashboard Admin

```
GET /admin/dashboard
  - Response: {
      total_pengajuan: number,
      pengajuan_status: { DALAM_PROSES, DIREVISI, DITOLAK, SELESAI },
      total_lembaga: number,
      recent_applications: [ ... ]
    }
```

#### 3.2.2 Management Pengajuan

```
GET /admin/pengajuan                    # List pengajuan
  - Filter: status, jenis_fasilitasi, lembaga_id, tanggal_range

GET /admin/pengajuan/:pengajuan_id      # Detail pengajuan + dokumen

PATCH /admin/pengajuan/:pengajuan_id/review
  - Body: {
      status: 'APPROVED' | 'REJECTED' | 'REVISI',
      catatan: string,
      surat_persetujuan_file?: file
    }
  - Action: Update status + kirim notifikasi

POST /admin/pengajuan/:pengajuan_id/survey
  - Body: { tanggal_survey: date, catatan: string }
  - Action: Jadwalkan survey (untuk hibah)

POST /admin/pengajuan/:pengajuan_id/bukti-transfer
  - Body: { file: upload }
  - Action: Upload bukti transfer dana
```

#### 3.2.3 Approval Profile Lembaga Update

```
GET /admin/verification/profile-updates   # List request perubahan data kritis
  - Response: [{
      lembaga_id, nik_lembaga,
      fields_changed: [ 'NIK_LEMBAGA', 'SERTIFIKAT', 'MASA_BERLAKU' ],
      old_values, new_values,
      created_at
    }]

PATCH /admin/verification/profile-updates/:update_id
  - Body: { status: 'APPROVED' | 'REJECTED', catatan: string }
  - Action: Approve/reject perubahan data kritis → update lembaga_budaya
```

#### 3.2.4 Notifikasi

```
POST /admin/notifikasi/send
  - Body: { lembaga_id, subject, message }
  - Action: Kirim notifikasi ke lembaga
```

#### 3.2.5 Tracking Laporan Tahunan

```
GET /admin/reporting/lembaga/:lembaga_id/yearly
  - Query: year
  - Response: {
      lembaga_info,
      pengajuan_per_bulan: [ ... ],
      total_dana_diajukan, total_dana_cair,
      jenis_pengajuan: [ PENTAS, HIBAH ]
    }
```

### 3.3 LEMBAGA (User Role)

#### 3.3.1 Authentication

```
POST /auth/register
  - Body: {
      // Data Lembaga
      nama_lembaga, jenis_kesenian, alamat, no_hp,
    nik_lembaga, masa_berlaku_sampai,
      sertifikat_file (upload),
      nomor_rekening, nama_bank, nama_pemegang_rekening,

      // Data Kepala Lembaga
    kepala_nik_ktp, kepala_nama_depan, kepala_nama_belakang,
    kepala_file_ktp (upload: PDF/JPG),

      // Akun Login
      password
    }
  - Action:
    1. Create lembaga_budaya (status: PENDING_VERIFICATION)
    2. Create kepala_lembaga (status: PENDING)
    3. Create users (nik_lembaga, login_type: NIK_LEMBAGA)
    4. Kirim email verifikasi
  - Response: { message, email_verification_link }

POST /auth/login
  - Body: { identifier: string, password: string }
    - identifier bisa email (admin) atau nik_lembaga (lembaga)
  - Action: Auto-detect type, validate, return JWT tokens
  - Response: { access_token, refresh_token, user }

POST /auth/verify-email
  - Body: { token: string }
  - Action: Verify email, auto-approve status (jika semua docs valid)

POST /auth/forgot-password
  - Body: { nik_lembaga: string }
  - Action: Generate reset token, kirim email
  - Response: { message }

POST /auth/reset-password
  - Body: { token: string, new_password: string }
  - Action: Reset password, invalidate token
```

#### 3.3.2 Profile Management

##### Lembaga Profile

```
GET /lembaga/profile
  - Response: { lembaga_budaya data + kepala_lembaga data + verification_status }

PATCH /lembaga/profile
  - Body: {
      alamat?, no_hp?,
      nomor_rekening?, nama_pemegang_rekening?
    }
  - Action:
    - User boleh update langsung untuk field non-kritis
    - Email lembaga tidak bisa diubah dari sisi user
    - NIK lembaga, nama lembaga, masa berlaku, akun, dan file sertifikat tidak bisa diubah dari sisi user
  - Response: { updated_profile }
```

##### Kepala Lembaga Profile

```
PATCH /lembaga/kepala-lembaga
  - Body: {
      nama_depan?, nama_belakang?,
      file_ktp? (optional re-upload, PDF/JPG)
    }
  - Action:
    - Update data kepala lembaga langsung
  - Response: { updated_kepala }
```

#### 3.3.3 Pengajuan Fasilitasi

##### Pengajuan Baru

```
POST /lembaga/pengajuan
  - Body: {
      jenis_fasilitasi_id: int,
      jenis_kegiatan: 'PENTAS' | 'HIBAH',

      // Informasi kegiatan
      informasi_kegiatan,

      // Pentas fields
      judul_kegiatan?, tujuan_kegiatan?, lokasi_kegiatan?,
      tanggal_mulai?, tanggal_selesai?,
      total_pengajuan_dana?, nomor_rekening?, nama_bank?, nama_pemegang_rekening?,

      // Hibah fields
      nama_penerima?, alamat_pengiriman?, provinsi?, kabupaten_kota?,
      kecamatan?, kelurahan_desa?, kode_pos?,

      // Document
      proposal_file (upload)
    }
  - Action:
    1. Create pengajuan (status: DALAM_PROSES)
    2. Create pengajuan workflow history
    3. Kirim notifikasi ke admin
  - Response: { pengajuan_id, status }

  - Business rule: Paket pengajuan dan batas pengajuan
    - Beberapa paket pengajuan dibedakan berdasarkan frekuensi pengajuan per lembaga:
      - Paket bersifat "satu-kali" (contoh: `paket pembinaan`, `paket a`, `paket b`) — setiap lembaga hanya boleh mengajukan sekali. Jika sudah ada pengajuan (dalam status apapun), pembuatan pengajuan baru untuk paket ini harus ditolak.
      - Paket bersifat "berkali-kali" (contoh: `paket c`, `paket d`) — lembaga boleh mengajukan berkali-kali tanpa batasan khusus.
    - Implementasi backend:
      - Tambahkan atribut pada master jenis paket/jenis_fasilitasi: `submission_type` ENUM('SINGLE','MULTIPLE') atau boolean `is_single_submission`.
      - Pada endpoint `POST /lembaga/pengajuan`, lakukan validasi awal:
        - Jika paket `is_single_submission = true`, cek apakah sudah ada pengajuan dengan `lembaga_id` dan `jenis_fasilitasi_id` yang sama. Jika ada, kembalikan 409 Conflict dengan pesan yang menjelaskan bahwa paket hanya dapat diajukan satu kali dan arahkan ke admin/dinas untuk bantuan.
      - Catatan migrasi: set default `is_single_submission` sesuai mapping desain (paket pembinaan/paket a/paket b = true; paket c/d = false).

    - UX / error guidance: ketika request ditolak karena aturan single-submission, respons harus menyertakan instruksi singkat: "Paket ini hanya bisa diajukan sekali. Hubungi Dinas Kebudayaan atau admin untuk bantuan pembaruan data atau pengecualian."

GET /lembaga/pengajuan
  - Query: status (filter: DALAM_PROSES, DIREVISI, DITOLAK, SELESAI)
  - Response: [{ pengajuan_id, jenis_fasilitasi, status, tanggal_pengajuan, ... }]

GET /lembaga/pengajuan/:pengajuan_id
  - Response: { full pengajuan data + comments dari admin }

PATCH /lembaga/pengajuan/:pengajuan_id
  - Body: { field: updated_value }
  - Action: Update pengajuan jika masih DALAM_PROSES / DIREVISI
  - Response: { updated_pengajuan }
```

##### Download Template

```
GET /lembaga/template/proposal/:jenis_fasilitasi
  - Response: file download (PDF/Word)

GET /lembaga/template/laporan/:jenis_fasilitasi
  - Response: file download
```

#### 3.3.4 Laporan Kegiatan

```
POST /lembaga/pengajuan/:pengajuan_id/laporan
  - Body: { file: upload }
  - Action:
    1. Create laporan_kegiatan
    2. Kirim notifikasi ke admin
  - Response: { laporan_id, status }

PATCH /lembaga/pengajuan/:pengajuan_id/laporan
  - Body: { file: upload }
  - Action: Update/re-upload laporan (jika ada catatan admin)

GET /lembaga/pengajuan/:pengajuan_id/laporan
  - Response: { laporan_data + admin_comments }
```

#### 3.3.5 Tracking Pengajuan

```
GET /lembaga/pengajuan/:pengajuan_id/tracking
  - Response: {
      status_timeline: [
        { status, timestamp, catatan_admin },
        ...
      ]
    }
```

#### 3.3.6 Riwayat Pengajuan (Halaman Terpisah)

```
GET /lembaga/riwayat-pengajuan
  - Query: jenis, tahun, status
  - Response: [{ pengajuan_id, status, jenis, tgl_pengajuan, tgl_selesai }]
  - Note: Ini halaman TERPISAH dari "Daftar Pengajuan" (halaman active)
```

---

## 4. Profile Edit Flow (Detail)

### 4.1 Lembaga Edit Profile

**Scenario 1: Edit Data Non-Kritis (Bisa Langsung Oleh User)**

```
User (Lembaga):
  PATCH /lembaga/profile
    { alamat: "Jalan Baru No 123" }

Server:
  1. Validate data
  2. Update lembaga_budaya.alamat
  3. Return: { success, updated_profile }

Admin:
  - Tidak ada aksi
```

**Scenario 2: User Coba Edit Data Kritis (Ditolak API)**

```
User (Lembaga):
  PATCH /lembaga/profile
    { sertifikat_file: <new_file>, masa_berlaku_sampai: "2025-12-31" }

Server:
  1. Reject request untuk field terproteksi
  2. Return 403 + pesan arahan
     "Perubahan NIK/nomor legalitas/sertifikat/masa berlaku harus melalui admin dinas kebudayaan"

Admin:
  - Melakukan update data kritis via endpoint admin
```

### 4.2 Kepala Lembaga Edit Profile

**Scenario: Edit Data Kepala Lembaga**

```
User (Lembaga):
  PATCH /lembaga/kepala-lembaga
    {
      nama_depan: "Ketua",
      nama_belakang: "Baru",
      file_ktp: <new_file>
    }

Server:
  1. Validate file (KTP: PDF/JPG)
  2. Update kepala_lembaga.nama_depan/nama_belakang, file_ktp
  3. Return: { success, updated_kepala }

Admin:
  - Tidak perlu approval terpisah untuk perubahan data kepala lembaga yang non-kritis
```

---

## 5. Email Templates (Gunakan Resend)

### Email Template List

1. **Email Verifikasi (Register)**
   - Template: Welcome + link verifikasi email
   - Trigger: POST /auth/register
   - Resend API call: `resend.emails.send()`

2. **Email Reset Password**
   - Template: Reset password link (valid 30 menit)
   - Trigger: POST /auth/forgot-password
   - Resend API call: `resend.emails.send()`

3. **Notifikasi Approval Pengajuan**
   - Template: Pengajuan disetujui + surat persetujuan download
   - Trigger: PATCH /admin/pengajuan/:id/review (status: APPROVED)

4. **Notifikasi Penolakan Pengajuan**
   - Template: Pengajuan ditolak + alasan + link revisi
   - Trigger: PATCH /admin/pengajuan/:id/review (status: REJECTED)

5. **Notifikasi Revisi Diperlukan**
   - Template: Pengajuan perlu revisi + catatan admin + link upload ulang
   - Trigger: PATCH /admin/pengajuan/:id/review (status: REVISI)

6. **Notifikasi Profile Update Terverifikasi**
   - Template: Data profil Anda sudah diverifikasi admin
   - Trigger: PATCH /admin/verification/profile-updates/:id (status: VERIFIED)

7. **Notifikasi Profile Update Ditolak**
   - Template: Data profil Anda ditolak + alasan + link edit ulang
   - Trigger: PATCH /admin/verification/profile-updates/:id (status: REJECTED)

8. **Admin Notification - Profile Update Pending**
   - Template: Ada data profil baru yang perlu di-review
   - Trigger: PATCH /lembaga/profile or PATCH /lembaga/kepala-lembaga

9. **Admin Notification - New Application**
   - Template: Ada pengajuan baru dari lembaga [nama]
   - Trigger: POST /lembaga/pengajuan

10. **Admin Notification - Laporan Submitted**
    - Template: Laporan kegiatan dari lembaga [nama] sudah di-upload
    - Trigger: POST /lembaga/pengajuan/:id/laporan

**Note**: Existing `MailService` + Resend API sudah implemented ✅

---

## 6. Implementation Priority & Sprint Breakdown

### 🔴 SPRINT 1 (Week 1-2) — CRITICAL: DB & Auth Setup

**Deliverable**: Database migration + Dual login auth + Register with kepala lembaga

Tasks:

- [ ] Create Prisma migration: `add_kepala_lembaga_and_nik_login`
  - New table: `kepala_lembaga`
  - Alter: `lembaga_budaya` (add nik_lembaga, masa_berlaku_sampai, sertifikat_file, etc)
  - Alter: `users` (add nik_lembaga, login_type)
  - Create indexes & constraints

- [ ] Update Prisma schema.prisma
  - Add KepalaLembaga model
  - Update LembagaBudaya model
  - Update User model

- [ ] Update AuthService
  - Implement dual login (email + NIK lembaga)
  - Update AuthController endpoints
  - Create DTOs: LoginByNikDto, ForgotPasswordDto, ResetPasswordDto

- [ ] Create LembagaService methods
  - `createKepalaLembaga()`
  - `updateKepalaLembaga()`
  - `updateLembagaProfile()` (hanya field non-kritis)
  - `verifyKepalaLembagaByAdmin()`

- [ ] Update Register flow
  - Input: data lembaga + data kepala + file KTP/sertifikat
  - Create users + lembaga_budaya + kepala_lembaga
  - Send email verification

- [ ] Migration script
  - Populate `kepala_lembaga` untuk existing lembaga (auto-generate dari data lama)
  - Populate `nik_lembaga` sebagai string unik untuk setiap lembaga

- [ ] Seed data
  - jenis_lembaga master data
  - jenis_fasilitasi master data
  - Template files (proposal, laporan)

**Testing**: Unit tests untuk auth & lembaga service

---

### 🟠 SPRINT 2 (Week 2-3) — HIGH: Admin Features & Auth Completion

**Deliverable**: Admin panel + Email verification + Password recovery

Tasks:

- [ ] Create AdminLembagaController
  - GET /admin/lembaga (list + filter)
  - GET /admin/lembaga/:nik (detail)
  - POST /admin/lembaga/:nik/reset-password
  - PATCH /admin/lembaga/:nik/status (suspend/activate)
  - POST /admin/lembaga/:nik/verify (verify kepala + sertifikat)

- [ ] Create PermissionGuards
  - SuperAdminGuard
  - AdminGuard (superadmin + admin)
  - LembagaGuard (only lembaga role)

- [ ] Email verification flow
  - Generate verification token (JWT, valid 24 jam)
  - Email link: `/auth/verify-email?token=...`
  - Auto-set status VERIFIED setelah verify email

- [ ] Forgot password flow
  - POST /auth/forgot-password (by nik_lembaga)
  - Generate reset token (valid 30 menit)
  - Email reset link
  - POST /auth/reset-password (validate token + update password)

- [ ] Profile update verification
  - Create profile_update_log table (track request perubahan data kritis)
  - Endpoint user menolak perubahan field kritis
  - GET /admin/verification/profile-updates (list pending)
  - PATCH /admin/verification/profile-updates/:id (approve/reject)

- [ ] Email integration
  - Send verification email on register
  - Send reset password email
  - Send profile update notification to admin

- [ ] Error handling & validation
  - Duplicate nik_lembaga check
  - Email format validation
  - File upload validation (KTP, sertifikat)

**Testing**: Unit tests for admin features, forgot password flow

---

### 🟡 SPRINT 3 (Week 3-4) — MEDIUM: Lembaga Features & Admin Continuation

**Deliverable**: Pengajuan management + Profile update UI + Master data CRUD

Tasks:

- [ ] Admin pengajuan review endpoints
  - PATCH /admin/pengajuan/:id/review (approve/reject/revisi)
  - POST /admin/pengajuan/:id/survey (schedule survey)
  - POST /admin/pengajuan/:id/bukti-transfer (upload proof)

- [ ] Admin master data CRUD
  - CreateAdminMasterController
  - CRUD /admin/jenis-lembaga
  - CRUD /admin/kuota-fasilitasi
  - CRUD /admin/jenis-fasilitasi
  - POST /admin/template-proposal (file upload)
  - POST /admin/template-laporan (file upload)

- [ ] Admin dashboard analytics
  - GET /admin/dashboard (visitor, pengajuan stats)
  - GET /admin/reporting/lembaga/:id/yearly (report per tahun)

- [ ] Lembaga profile update endpoints
  - PATCH /lembaga/profile (hanya field non-kritis)
  - PATCH /lembaga/kepala-lembaga (nama depan/belakang + file KTP PDF/JPG)
  - GET /lembaga/profile (view current profile)

- [ ] Two separate pages in UI
  - "Daftar Pengajuan" (page 1): active applications
  - "Riwayat Pengajuan" (page 2): history + rejected
  - Endpoints: GET /lembaga/pengajuan + GET /lembaga/riwayat-pengajuan

- [ ] Lembaga pengajuan endpoints (improve existing)
  - POST /lembaga/pengajuan (create new)
  - PATCH /lembaga/pengajuan/:id (update if DALAM_PROSES/DIREVISI)
  - GET /lembaga/pengajuan (daftar aktif)
  - GET /lembaga/riwayat-pengajuan (history terpisah)

- [ ] Laporan kegiatan endpoints
  - POST /lembaga/pengajuan/:id/laporan
  - PATCH /lembaga/pengajuan/:id/laporan
  - GET /lembaga/pengajuan/:id/laporan

- [ ] Notifikasi integration
  - Trigger email: approval, rejection, revisi, profile verified
  - Admin notifications: new application, profile update pending

**Testing**: E2E tests for pengajuan workflow

---

### 🟢 SPRINT 4-5 (Week 4-5) — LOW: Testing, Data Migration & Deployment

**Deliverable**: Full test coverage + production-ready + data migration

Tasks:

- [ ] Unit tests
  - AuthService (dual login, password recovery)
  - LembagaService (create, update, verification)
  - AdminService (management, verification)
  - Email service (Resend integration)

- [ ] E2E tests
  - Register flow (lembaga + kepala data + KTP/sertifikat upload)
  - Login by NIK lembaga + email
  - Forgot password flow
  - Pengajuan workflow (submit → review → approve/reject)
  - Profile update → admin approval

- [ ] Data migration script (for existing lembaga data)
  - Populate kepala_lembaga from existing users
  - Generate nik_lembaga in proper format
  - Set initial status_verifikasi

- [ ] Data rollback script (emergency)
  - Reverse migrations
  - Restore old data structure

- [ ] Performance testing
  - Query optimization (indexes)
  - Database load testing
  - File upload performance

- [ ] Documentation
  - API documentation (Swagger/OpenAPI update)
  - Deployment guide
  - User manual (lembaga + admin)

- [ ] Production checklist
  - Environment variables validated
  - Secrets secure (JWT, API keys)
  - Error handling complete
  - Logging configured
  - Database backups planned

- [ ] UAT coordination
  - Internal testing (dev team)
  - PM/stakeholder testing (business flow)
  - Fix bugs based on feedback

- [ ] Go-live preparation
  - Data migration dry-run
  - Rollback procedure validated
  - Monitoring/alerts configured
  - Communication plan (notify users)

**Testing**: Full regression + production-like environment

---

## 7. Verification Strategy

### User Editable Fields (Immediate)

- Alamat lembaga
- No HP lembaga
- Nomor rekening
- Nama bank
- Nama pemegang rekening
- Nama depan kepala lembaga
- Nama belakang kepala lembaga
- File KTP kepala lembaga (PDF/JPG)

### Admin-Only Fields

- NIK lembaga budaya
- Nomor legalitas terkait lembaga
- Sertifikat lembaga (file)
- Masa berlaku lembaga (tanggal akhir)
- Nama lembaga
- Email lembaga
- Data akun login

### Verification Flow

```
Lembaga edit field non-kritis
  ↓
Server: validasi + update langsung
  ↓
Return success

Lembaga minta perubahan field kritis
  ↓
Server: tolak perubahan via endpoint user + berikan arahan hubungi admin
  ↓
Admin: update data kritis via endpoint admin
```

---

## 8. Risk & Mitigation

| Risk                                | Impact | Mitigation                                             |
| ----------------------------------- | ------ | ------------------------------------------------------ |
| Data migration: email → NIK lembaga | HIGH   | Prepare detailed mapping + test script + rollback plan |
| Existing user session invalidation  | MEDIUM | Graceful login transition (allow both email+NIK dulu)  |
| Resend email delivery reliability   | MEDIUM | Implement retry logic, fallback to other provider      |
| New table performance               | LOW    | Index optimization, query testing before prod          |
| Email verification token bypass     | MEDIUM | Token validation + TTL enforcement + rate limiting     |
| Profile update race conditions      | LOW    | Use DB locks / transactions for sensitive fields       |

---

## 9. Timeline & Resource Estimate

| Sprint                 | Duration       | Team                          | Deliverables                                     |
| ---------------------- | -------------- | ----------------------------- | ------------------------------------------------ |
| S1: DB & Auth          | 1-2 minggu     | 1 Backend + 1 QA              | Schema migration, dual login, register           |
| S2: Admin & Auth       | 1-2 minggu     | 1 Backend + 1 QA              | Admin panel, email verification, verification UI |
| S3: Lembaga & Master   | 1-2 minggu     | 1 Backend + 1 Frontend + 1 QA | Pengajuan mgmt, profile update, 2 pages terpisah |
| S4-5: Testing & Deploy | 1 minggu       | 1 Backend + 1 QA + 1 DevOps   | Tests, data migration, production ready          |
| **Total**              | **4-5 minggu** | **2-3 people**                | **Complete system**                              |

---

## 10. Questions to Confirm

Sebelum kick-off Sprint 1, pastikan:

1. ✅ **1 Akun per Lembaga** — Confirmed (login via NIK lembaga)
2. ✅ **No Penangung Jawab** — Confirmed (hanya kepala lembaga)
3. ✅ **Profile Update Rule** — Confirmed (user hanya edit field non-kritis, field kritis admin-only)
4. ✅ **Riwayat & Daftar Pisah** — Confirmed (2 halaman terpisah)
5. ✅ **Resend Email** — Confirmed (sudah implemented)

**Additional clarifications needed?**

- [ ] Approval workflow untuk profile update — sudah jelas?
- [ ] Email templates — ada request tambahan?
- [ ] Notifikasi logic — OK dengan rencana di atas?
- [ ] Timeline 4-5 minggu — feasible?

---

## 11. Next Steps

1. **Konfirmasi**: Review planning doc ini sesuai fitur yang dibutuhkan
2. **Alignment**: Clarify points yang masih kurang jelas
3. **Finalize**: Buat Jira tickets per sprint
4. **Kick-off**: Sprint 1 development dimulai

---

## Appendix: Reference & Existing Code

- **Existing Auth**: `src/auth/auth.service.ts`, `auth/strategies/jwt.strategy.ts`
- **Existing Lembaga**: `src/lembaga/lembaga.service.ts`, `lembaga.controller.ts`
- **Existing Mail**: `src/mail/mail.service.ts` (Resend integration ✅)
- **Existing Schema**: `prisma/schema.prisma`
- **Existing Migrations**: `prisma/migrations/`

---

**Document Version**: 1.1  
**Last Updated**: Mei 2026  
**Status**: Revised per update requirement
