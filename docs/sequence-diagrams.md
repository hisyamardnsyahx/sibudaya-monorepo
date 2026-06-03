# Sibudaya-be Sequence Diagrams

Dokumentasi sequence diagram untuk semua modul di Sibudaya-be backend.

## Table of Contents

### 1. Auth Module

- [1.1 Register User](#11-register-user)
- [1.2 Login](#12-login)
- [1.3 Refresh Token](#13-refresh-token)
- [1.4 Reset Password](#14-reset-password)
- [1.5 Verify Email](#15-verify-email)
- [1.6 Resend Verification Email](#16-resend-verification-email)
- [1.7 Resend Verification by Token](#17-resend-verification-by-token)
- [1.8 Logout](#18-logout)
- [1.9 Update User Profile](#19-update-user-profile)
- [1.10 Change User Password](#110-change-user-password)

### 2. Lembaga Module

- [2.1 Lihat Profile Lembaga](#21-lihat-profile-lembaga)
- [2.2 Update Profile Lembaga](#22-update-profile-lembaga)
- [2.3 Upload Sertifikat NIK](#23-upload-sertifikat-nik)
- [2.4 Update Kepala Lembaga](#24-update-kepala-lembaga)

### 3. Pengajuan Module (User)

- [3.1 Submit Pengajuan Pentas](#31-submit-pengajuan-pentas)
- [3.2 Submit Pengajuan Hibah](#32-submit-pengajuan-hibah)
- [3.3 Upload Laporan Kegiatan](#33-upload-laporan-kegiatan)
- [3.4 Revisi Pengajuan](#34-revisi-pengajuan)

### 4. Admin Pengajuan Module

- [4.1 Review Pemeriksaan](#41-review-pemeriksaan)
- [4.2 Survey Lapangan (Hibah)](#42-survey-lapangan-hibah)
- [4.3 Surat Persetujuan](#43-surat-persetujuan)
- [4.4 Review Laporan Kegiatan](#44-review-laporan-kegiatan)
- [4.5 Pencairan Dana (Pentas)](#45-pencairan-dana-pentas)
- [4.6 Pengiriman Sarana (Hibah)](#46-pengiriman-sarana-hibah)

### 5. Admin Fasilitasi Module

- [5.1 Kelola Jenis Fasilitasi](#51-kelola-jenis-fasilitasi)
- [5.2 Kelola Paket Fasilitasi](#52-kelola-paket-fasilitasi)
- [5.3 Upload Template](#53-upload-template)
- [5.4 Get Detail Jenis with Quota](#54-get-detail-jenis-with-quota)

### 6. Admin Account Module

- [6.1 Kelola Akun Admin](#61-kelola-akun-admin)
- [6.2 Reset Password Admin](#62-reset-password-admin)

### 7. Notifikasi Module

- [7.1 Kirim Notifikasi](#71-kirim-notifikasi)
- [7.2 Baca Notifikasi](#72-baca-notifikasi)

### 8. Admin Lembaga Module

- [8.1 List All Lembaga](#81-list-all-lembaga)
- [8.2 Detail Lembaga](#82-detail-lembaga)
- [8.3 Edit Lembaga Info](#83-edit-lembaga-info)
- [8.4 Update Lembaga Avatar](#84-update-lembaga-avatar)
- [8.5 Change Lembaga Password](#85-change-lembaga-password)
- [8.6 Delete Lembaga](#86-delete-lembaga)

### 9. Analytics Module

- [9.1 Get Analytics Metrics](#91-get-analytics-metrics)

---

## 1. Auth Module

### 1.1 Register User

```mermaid
sequenceDiagram
    participant C as Client
    participant AC as AuthController
    participant AS as AuthService
    participant PR as PrismaService
    participant MS as MailService
    participant DB as Database

    C->>AC: POST /auth/register
    Note over C,AC: multipart/form-data (RegisterDto + files: sertifikat_file, kepala_file_ktp)

    alt Password dan Confirm Password tidak cocok
        AC-->>C: 400 Bad Request
    else File sertifikat_file / kepala_file_ktp tidak lengkap
        AC-->>C: 400 Bad Request
    else Sukses Validasi Awal
        AC->>AS: register(dto, files)
        AS->>PR: Check existing email, nik_lembaga, nik_ktp
        PR->>DB: SELECT * FROM users/lembaga_budaya/kepala_lembaga
        DB-->>PR: existences
        alt Email / NIK lembaga / NIK KTP kepala sudah terdaftar
            PR-->>AS: exists
            AS-->>AC: ConflictException
            AC-->>C: 409 Conflict
        else Sukses Check
            AS->>AS: bcrypt.hash(password)
            AS->>AS: buildFilePathFromMulter(sertifikat_file, kepala_file_ktp)
            AS->>PR: transaction (create user, lembaga_budaya, kepala_lembaga)
            PR->>DB: INSERT INTO users, lembaga_budaya, kepala_lembaga
            DB-->>PR: created records
            PR-->>AS: user
            AS->>AS: generateVerificationToken()
            AS->>PR: update user (save verification details)
            PR->>DB: UPDATE users SET email_verification_token
            DB-->>PR: updated
            AS->>MS: sendVerificationEmail(email, token)
            MS-->>AS: sent
            AS-->>AC: {message: "Registrasi berhasil..."}
            AC-->>C: 201 Created
        end
    end
```

### 1.2 Login

```mermaid
sequenceDiagram
    participant C as Client
    participant AC as AuthController
    participant AS as AuthService
    participant PR as PrismaService
    participant DB as Database

    C->>AC: POST /auth/login
    Note over C,AC: LoginDto (email or nik_lembaga + password)

    AC->>AS: loginByCredential(dto)
    
    alt Menggunakan nik_lembaga
        AS->>AS: loginWithNik(nik, password)
        AS->>AS: validateUserByNik(nik, password)
        AS->>PR: findFirst user (nik_lembaga)
        PR->>DB: SELECT * FROM users JOIN lembaga_budaya
        DB-->>PR: user details
    else Menggunakan email
        AS->>AS: validateUserByEmail(email, password)
        AS->>PR: findUnique user (email)
        PR->>DB: SELECT * FROM users JOIN lembaga_budaya
        DB-->>PR: user details
    end

    alt User tidak ditemukan / password hash tidak cocok
        PR-->>AS: null / invalid
        AS-->>AC: UnauthorizedException
        AC-->>C: 401 Unauthorized
    else NIK lembaga sudah kadaluarsa (isLembagaNikExpired)
        AS-->>AC: ForbiddenException
        AC-->>C: 403 Forbidden
    else Email belum diverifikasi (is_email_verified = false)
        AS-->>AC: ForbiddenException
        AC-->>C: 403 Forbidden
    else Sukses
        AS->>AS: generateTokens(payload)
        AS-->>AC: {access_token, refresh_token, user}
        AC->>AC: setAuthCookies(res, tokens)
        Note over AC: Set httpOnly cookies for access_token and refresh_token
        AC-->>C: 200 OK (Set-Cookie: access_token, refresh_token)
    end
```

### 1.3 Refresh Token

```mermaid
sequenceDiagram
    participant C as Client
    participant AC as AuthController
    participant AS as AuthService
    participant JWT as JwtService
    participant PR as PrismaService
    participant DB as Database

    C->>AC: POST /auth/refresh
    Note over C,AC: {refresh_token} or readCookie(refresh_token)

    AC->>AS: refreshTokens(refreshToken)
    AS->>JWT: verify(refreshToken)

    alt Token invalid/expired
        JWT-->>AS: Error
        AS-->>AC: UnauthorizedException
        AC-->>C: 401 Unauthorized
    else Token valid
        JWT-->>AS: payload (sub, email, role)
        AS->>PR: findUnique(user_id)
        PR->>DB: SELECT * FROM users WHERE user_id
        DB-->>PR: user | null

        alt User tidak ditemukan
            PR-->>AS: null
            AS-->>AC: UnauthorizedException
            AC-->>C: 401 Unauthorized
        else Email belum diverifikasi
            AS-->>AC: ForbiddenException
            AC-->>C: 403 Forbidden
        else Sukses
            AS->>JWT: sign(newPayload)
            JWT-->>AS: new access_token
            AS-->>AC: {access_token}
            AC->>AC: setAuthCookies(res, refreshed)
            AC-->>C: 200 OK (Set-Cookie: access_token)
        end
    end
```

### 1.4 Reset Password

```mermaid
sequenceDiagram
    participant C as Client
    participant AC as AuthController
    participant AS as AuthService
    participant MS as MailService
    participant JWT as JwtService
    participant PR as PrismaService
    participant DB as Database

    Note over C,DB: Forgot Password via Email Flow
    C->>AC: POST /auth/forgot-password
    Note over C,AC: {email}

    AC->>AS: forgotPasswordByEmail(email)
    AS->>PR: findUnique(email)
    PR->>DB: SELECT * FROM users WHERE email
    DB-->>PR: user | null

    alt User tidak ditemukan
        AS-->>AC: {message: "Jika email terdaftar..."}
        AC-->>C: 200 OK
    else User ditemukan
        AS->>JWT: sign(resetPayload, 30m expiry)
        JWT-->>AS: reset_token
        AS->>PR: update user reset hash
        PR->>DB: UPDATE users SET password_reset_token_hash
        AS->>MS: sendResetPasswordEmail(email, token)
        MS-->>AS: sent
        AS-->>AC: {message: "Jika email terdaftar..."}
        AC-->>C: 200 OK
    end

    Note over C,DB: Forgot Password via NIK + Email Flow
    C->>AC: POST /auth/forgot-password/nik
    Note over C,AC: {nik_lembaga, email}

    AC->>AS: forgotPasswordByNik(dto)
    AS->>PR: findFirst(nik_lembaga)
    PR->>DB: SELECT * FROM users
    DB-->>PR: user | null

    alt User tidak ditemukan
        AS-->>AC: {message: "Jika NIK terdaftar..."}
        AC-->>C: 200 OK
    else User ditemukan tapi email tidak cocok
        AS-->>AC: BadRequestException
        AC-->>C: 400 Bad Request
    else User ditemukan & email cocok
        AS->>JWT: sign(resetPayload, 30m)
        AS->>PR: update user reset hash
        AS->>MS: sendResetPasswordEmail(email, token)
        AS-->>AC: {message: "Link reset password sudah dikirim..."}
        AC-->>C: 200 OK
    end

    Note over C,DB: Reset Password Flow
    C->>AC: POST /auth/reset-password
    Note over C,AC: {token, newPassword, confirmPassword}

    AC->>AS: resetPassword(token, newPassword, confirmPassword)
    alt Password dan Confirm Password tidak cocok
        AS-->>AC: BadRequestException
        AC-->>C: 400 Bad Request
    else Sukses
        AS->>JWT: verify(token)
        alt Token invalid/expired
            JWT-->>AS: Error
            AS-->>AC: UnauthorizedException
            AC-->>C: 401 Unauthorized
        else Token valid
            JWT-->>AS: payload
            AS->>PR: findUnique(user_id)
            alt Password baru sama dengan password lama
                AS-->>AC: BadRequestException
                AC-->>C: 400 Bad Request
            else Sukses Reset
                AS->>AS: bcrypt.hash(newPassword)
                AS->>PR: update user password
                PR->>DB: UPDATE users SET password_hash, token = null
                DB-->>PR: updated
                AS-->>AC: {message: "Password berhasil direset."}
                AC-->>C: 200 OK
            end
        end
    end
```

### 1.5 Verify Email

```mermaid
sequenceDiagram
    participant C as Client
    participant AC as AuthController
    participant AS as AuthService
    participant PR as PrismaService
    participant DB as Database

    C->>AC: POST /auth/verify-email
    Note over C,AC: VerifyEmailDto (token)

    AC->>AS: verifyEmail(token)
    AS->>PR: findFirst user (email_verification_token = token)
    PR->>DB: SELECT * FROM users WHERE token
    DB-->>PR: user | null

    alt User tidak ditemukan
        AS-->>AC: BadRequestException
        AC-->>C: 400 Bad Request
    else Token verifikasi sudah expired
        AS-->>AC: BadRequestException
        AC-->>C: 400 Bad Request
    else Sukses
        AS->>PR: update user (is_email_verified = true, tokens = null)
        PR->>DB: UPDATE users
        DB-->>PR: updated
        AS-->>AC: {message: "Email berhasil diverifikasi. Silakan login."}
        AC-->>C: 200 OK
    end
```

### 1.6 Resend Verification Email

```mermaid
sequenceDiagram
    participant C as Client
    participant AC as AuthController
    participant AS as AuthService
    participant PR as PrismaService
    participant MS as MailService
    participant DB as Database

    C->>AC: POST /auth/resend-verification
    Note over C,AC: ResendVerificationDto (email)

    AC->>AS: resendVerification(email)
    AS->>PR: findUnique user (email)
    PR->>DB: SELECT * FROM users WHERE email
    DB-->>PR: user | null

    alt User tidak ditemukan
        AS-->>AC: {message: "Jika email terdaftar..."}
        AC-->>C: 200 OK
    else Email sudah diverifikasi sebelumnya
        AS-->>AC: BadRequestException
        AC-->>C: 400 Bad Request
    else Rate limit tercapai (>= 3x per jam)
        AS-->>AC: BadRequestException
        AC-->>C: 400 Bad Request
    else Sukses
        AS->>AS: generateVerificationToken()
        AS->>PR: update user verification tokens & last_sent_at
        PR->>DB: UPDATE users
        AS->>MS: sendVerificationEmail(email, token)
        AS-->>AC: {message: "Jika email terdaftar..."}
        AC-->>C: 200 OK
    end
```

### 1.7 Resend Verification by Token

```mermaid
sequenceDiagram
    participant C as Client
    participant AC as AuthController
    participant AS as AuthService
    participant PR as PrismaService
    participant DB as Database

    C->>AC: POST /auth/resend-verification-token
    Note over C,AC: VerifyEmailDto (token)

    AC->>AS: resendVerificationByToken(token)
    AS->>PR: findFirst user (email_verification_token = token)
    PR->>DB: SELECT * FROM users WHERE token
    DB-->>PR: user | null

    alt Token invalid
        AS-->>AC: BadRequestException
        AC-->>C: 400 Bad Request
    else Email sudah diverifikasi
        AS-->>AC: {message: "Email sudah diverifikasi..."}
        AC-->>C: 200 OK
    else Sukses
        AS->>AS: resendVerificationEmail(user.email)
        AS-->>AC: {message: "Email verifikasi baru sudah dikirim..."}
        AC-->>C: 200 OK
    end
```

### 1.8 Logout

```mermaid
sequenceDiagram
    participant C as Client
    participant AC as AuthController

    C->>AC: POST /auth/logout
    AC->>AC: clearAuthCookies(res)
    Note over AC: Clears access_token and refresh_token cookies
    AC-->>C: 200 OK
```

### 1.9 Update User Profile

```mermaid
sequenceDiagram
    participant C as Client
    participant JG as JwtAuthGuard
    participant AC as AuthController
    participant AS as AuthService
    participant PR as PrismaService
    participant DB as Database

    C->>AC: PATCH /auth/me
    Note over C,AC: UpdateProfileDto (first_name, last_name, email, no_telp, address) + Bearer

    AC->>JG: Validate JWT
    JG-->>AC: req.user

    AC->>AS: updateProfile(user_id, dto)
    alt Role LEMBAGA dan email dikirim di body
        AS-->>AC: ForbiddenException
        AC-->>C: 403 Forbidden
    else Email dirubah (Admin/SuperAdmin) dan sudah terdaftar di user lain
        AS->>PR: findUnique(email)
        PR-->>AS: existing user
        AS-->>AC: ConflictException
        AC-->>C: 409 Conflict
    else Sukses
        AS->>PR: transaction (update user, update email di lembaga_budaya jika diubah)
        PR->>DB: UPDATE users, lembaga_budaya
        DB-->>PR: updated user
        AS-->>AC: SafeUser
        AC-->>C: 200 OK
    end
```

### 1.10 Change User Password

```mermaid
sequenceDiagram
    participant C as Client
    participant JG as JwtAuthGuard
    participant AC as AuthController
    participant AS as AuthService
    participant PR as PrismaService
    participant DB as Database

    C->>AC: PATCH /auth/me/password
    Note over C,AC: ChangePasswordDto (current_password, password, confirm_password) + Bearer

    AC->>JG: Validate JWT
    JG-->>AC: req.user

    alt Password baru dan konfirmasi tidak cocok
        AC-->>C: 400 Bad Request
    else Sukses Validasi Awal
        AC->>AS: changePassword(user_id, dto)
        AS->>PR: findUnique user (user_id)
        PR->>DB: SELECT * FROM users
        DB-->>PR: user
        alt Password lama (current_password) tidak valid
            AS-->>AC: UnauthorizedException
            AC-->>C: 401 Unauthorized
        else Password baru sama dengan password lama
            AS-->>AC: BadRequestException
            AC-->>C: 400 Bad Request
        else Sukses
            AS->>AS: bcrypt.hash(new password)
            AS->>PR: update user password hash
            PR->>DB: UPDATE users SET password_hash
            DB-->>PR: updated
            AS-->>AC: {message: "Password berhasil diperbarui."}
            AC-->>C: 200 OK
        end
    end
```

---

## 2. Lembaga Module

### 2.1 Lihat Profile Lembaga

```mermaid
sequenceDiagram
    participant C as Client
    participant JG as JwtAuthGuard
    participant LC as LembagaController
    participant LS as LembagaService
    participant PR as PrismaService
    participant DB as Database

    C->>LC: GET /lembaga/profile
    LC->>JG: Validate JWT
    JG-->>LC: req.user

    LC->>LS: getProfile(user_id)
    LS->>PR: findUnique lembaga_budaya
    PR->>DB: SELECT * FROM lembaga_budaya WHERE user_id
    DB-->>PR: lembaga | null

    alt Lembaga tidak ditemukan
        PR-->>LS: null
        LS-->>LC: NotFoundException
        LC-->>C: 404 Not Found
    else Sukses
        PR-->>LS: lembaga details
        LS-->>LC: lembaga
        LC-->>C: 200 OK
    end
```

### 2.2 Update Profile Lembaga

```mermaid
sequenceDiagram
    participant C as Client
    participant JG as JwtAuthGuard
    participant LC as LembagaController
    participant LS as LembagaService
    participant PR as PrismaService
    participant DB as Database

    C->>LC: PATCH /lembaga/profile
    Note over C,LC: UpdateLembagaProfileDto + Bearer

    LC->>JG: Validate JWT
    JG-->>LC: req.user

    LC->>LS: updateLembagaProfile(user_id, dto)
    alt NIK lembaga dikirim di body
        LS-->>LC: ForbiddenException
        LC-->>C: 403 Forbidden
    else Pengiriman field terlarang (alamat, no_hp, nama_lembaga, masa_berlaku_sampai, sertifikat_file, email)
        LS-->>LC: ForbiddenException
        LC-->>C: 403 Forbidden
    else Sukses (Hanya mengupdate nomor_rekening, nama_bank, nama_pemegang_rekening)
        LS->>PR: update lembaga_budaya
        PR->>DB: UPDATE lembaga_budaya SET bank fields
        DB-->>PR: updated lembaga
        PR-->>LS: lembaga
        LS-->>LC: lembaga
        LC-->>C: 200 OK
    end
```

### 2.3 Upload Sertifikat NIK

```mermaid
sequenceDiagram
    participant C as Client
    participant JG as JwtAuthGuard
    participant LC as LembagaController
    participant LS as LembagaService
    participant US as UploadService
    participant PR as PrismaService
    participant DB as Database

    C->>LC: PATCH /lembaga/me/sertifikat-nik
    Note over C,LC: multipart/form-data (file + UploadSertifikatNikDto) + Bearer

    LC->>JG: Validate JWT
    JG-->>LC: req.user

    alt File tidak dikirim
        LC-->>C: 400 Bad Request
    else Sukses Validasi
        LC->>LS: uploadSertifikatNik(user_id, dto, file)
        LS->>LS: findLembagaByUserOrThrow(user_id)
        LS->>US: replaceFileFromMulter(file, oldPath)
        US-->>LS: newFilePath
        LS->>PR: upsert sertifikat_nik (status_verifikasi = PENDING)
        PR->>DB: INSERT/UPDATE sertifikat_nik
        DB-->>PR: sertifikat
        PR-->>LS: sertifikat
        LS-->>LC: sertifikat
        LC-->>C: 200 OK
    end
```

### 2.4 Update Kepala Lembaga

```mermaid
sequenceDiagram
    participant C as Client
    participant JG as JwtAuthGuard
    participant LC as LembagaController
    participant LS as LembagaService
    participant US as UploadService
    participant PR as PrismaService
    participant DB as Database

    C->>LC: PATCH /lembaga/kepala-lembaga
    Note over C,LC: multipart/form-data (UpdateKepalaLembagaDto + file_ktp) + Bearer

    LC->>JG: Validate JWT
    JG-->>LC: req.user

    LC->>LS: updateKepalaLembaga(user_id, dto, file)
    LS->>LS: findLembagaByUserOrThrow(user_id)
    
    alt Data kepala lembaga tidak ditemukan
        LS-->>LC: NotFoundException
        LC-->>C: 404 Not Found
    else Body kosong dan file kosong
        LS-->>LC: BadRequestException
        LC-->>C: 400 Bad Request
    else Sukses
        opt File KTP dikirim
            LS->>US: replaceFileFromMulter(file, oldKtpPath)
            US-->>LS: newKtpPath
        end
        LS->>PR: update kepala_lembaga
        PR->>DB: UPDATE kepala_lembaga SET fields
        DB-->>PR: updated kepala
        PR-->>LS: kepala
        LS-->>LC: kepala
        LC-->>C: 200 OK
    end
```

---

## 3. Pengajuan Module (User)

### 3.1 Submit Pengajuan Pentas

```mermaid
sequenceDiagram
    participant C as Client
    participant JG as JwtAuthGuard
    participant PC as PengajuanController
    participant PS as PengajuanService
    participant SS as SubmissionService
    participant NS as NotifikasiService
    participant PR as PrismaService
    participant DB as Database

    C->>PC: POST /pengajuan/pentas
    Note over C,PC: multipart/form-data (proposal_file + CreatePengajuanPentasDto)

    PC->>JG: Validate JWT + Role USER
    JG-->>PC: req.user (user_id)

    PC->>PS: submitPentas(userId, dto, file)
    PS->>SS: submitPentas(userId, dto, file)

    SS->>PR: findUnique lembaga by user_id
    PR->>DB: SELECT lembaga + sertifikat_nik
    DB-->>PR: lembaga | null

    alt Lembaga tidak ditemukan
        PR-->>SS: null
        SS-->>PC: NotFoundException
        PC-->>C: 404 Not Found
    end

    alt Sertifikat belum verified
        SS-->>PC: BadRequestException
        PC-->>C: 400 Bad Request
    end

    SS->>PR: create pengajuan
    Note over SS,PR: jenis_fasilitasi_id: 1 (PENTAS)
    PR->>DB: INSERT INTO pengajuan
    DB-->>PR: pengajuan

    SS->>PR: create laporan_kegiatan (template)
    PR->>DB: INSERT INTO laporan_kegiatan

    SS->>NS: kirimKeAdminDanSuperAdmin()
    Note over SS,NS: Notifikasi pengajuan baru

    SS-->>PS: pengajuan
    PS-->>PC: pengajuan
    PC-->>C: 201 Created
```

### 3.2 Submit Pengajuan Hibah

```mermaid
sequenceDiagram
    participant C as Client
    participant JG as JwtAuthGuard
    participant PC as PengajuanController
    participant PS as PengajuanService
    participant SS as SubmissionService
    participant NS as NotifikasiService
    participant PR as PrismaService
    participant DB as Database

    C->>PC: POST /pengajuan/hibah
    Note over C,PC: multipart/form-data (proposal_file + CreatePengajuanHibahDto)

    PC->>JG: Validate JWT + Role USER
    JG-->>PC: req.user (user_id)

    PC->>PS: submitHibah(userId, dto, file)
    PS->>SS: submitHibah(userId, dto, file)

    SS->>PR: findUnique lembaga + sertifikat
    PR->>DB: SELECT lembaga + sertifikat_nik
    DB-->>PR: lembaga

    alt Validasi gagal (lembaga/sertifikat)
        SS-->>PC: Exception
        PC-->>C: 4xx Error
    end

    SS->>PR: findUnique paket_fasilitasi
    PR->>DB: SELECT * FROM paket_fasilitasi
    DB-->>PR: paket

    alt Paket tidak ditemukan
        SS-->>PC: NotFoundException
        PC-->>C: 404 Not Found
    end

    SS->>PR: create pengajuan
    Note over SS,PR: jenis_fasilitasi_id: 2 (HIBAH), alamat pengiriman
    PR->>DB: INSERT INTO pengajuan
    DB-->>PR: pengajuan

    SS->>PR: create laporan_kegiatan (template)
    PR->>DB: INSERT INTO laporan_kegiatan

    SS->>NS: kirimKeAdminDanSuperAdmin()

    SS-->>PS: pengajuan
    PS-->>PC: pengajuan
    PC-->>C: 201 Created
```

### 3.3 Upload Laporan Kegiatan

```mermaid
sequenceDiagram
    participant C as Client
    participant JG as JwtAuthGuard
    participant PC as PengajuanController
    participant PS as PengajuanService
    participant LS as LaporanService
    participant NS as NotifikasiService
    participant PR as PrismaService
    participant DB as Database

    C->>PC: POST /pengajuan/:id/laporan
    Note over C,PC: multipart/form-data (file_laporan)

    PC->>JG: Validate JWT + Role USER
    JG-->>PC: req.user (user_id)

    PC->>PS: uploadLaporan(pengajuanId, userId, file)
    PS->>LS: uploadLaporan(pengajuanId, userId, file)

    LS->>PR: findUnique pengajuan + laporan
    PR->>DB: SELECT pengajuan + laporan + lembaga
    DB-->>PR: pengajuan | null

    alt Pengajuan tidak ditemukan / bukan milik user
        LS-->>PC: NotFoundException / ForbiddenException
        PC-->>C: 404/403 Error
    end

    alt Status bukan DISETUJUI
        LS-->>PC: BadRequestException
        PC-->>C: 400 Bad Request
    end

    LS->>PR: update laporan_kegiatan
    Note over LS,PR: file_laporan, status: DALAM_PROSES
    PR->>DB: UPDATE laporan_kegiatan
    DB-->>PR: laporan

    LS->>NS: kirimKeAdminDanSuperAdmin()
    Note over LS,NS: Notifikasi laporan diupload

    LS-->>PS: laporan
    PS-->>PC: laporan
    PC-->>C: 200 OK
```

### 3.4 Revisi Pengajuan

```mermaid
sequenceDiagram
    participant C as Client
    participant JG as JwtAuthGuard
    participant PC as PengajuanController
    participant PS as PengajuanService
    participant RS as RevisionService
    participant NS as NotifikasiService
    participant PR as PrismaService
    participant DB as Database

    C->>PC: PATCH /pengajuan/:id/revisi/pentas
    Note over C,PC: UpdatePengajuanPentasDto + optional file

    PC->>JG: Validate JWT + Role USER
    JG-->>PC: req.user (user_id)

    PC->>PS: revisiPentas(id, userId, dto, file)
    PS->>RS: revisiPentas(id, userId, dto, file)

    RS->>PR: findUnique pengajuan
    PR->>DB: SELECT pengajuan + lembaga
    DB-->>PR: pengajuan

    alt Pengajuan tidak ditemukan / bukan milik user
        RS-->>PC: NotFoundException / ForbiddenException
        PC-->>C: 404/403 Error
    end

    alt Status pemeriksaan bukan DITOLAK
        RS-->>PC: BadRequestException
        PC-->>C: 400 Bad Request
    end

    alt Ada file baru
        RS->>RS: Delete old file, save new file
    end

    RS->>PR: update pengajuan
    Note over RS,PR: status_pemeriksaan: DALAM_PROSES, data baru
    PR->>DB: UPDATE pengajuan
    DB-->>PR: pengajuan

    RS->>NS: kirimKeAdminDanSuperAdmin()
    Note over RS,NS: Notifikasi revisi dikirim

    RS-->>PS: pengajuan
    PS-->>PC: pengajuan
    PC-->>C: 200 OK
```

---

## 4. Admin Pengajuan Module

### 4.1 Review Pemeriksaan

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant JG as JwtAuthGuard
    participant RG as RolesGuard
    participant AC as AdminPengajuanController
    participant AS as AdminPengajuanService
    participant NS as NotifikasiService
    participant PR as PrismaService
    participant DB as Database

    Note over C,DB: Setujui Pemeriksaan
    C->>AC: PATCH /admin/pengajuan/:id/setujui
    Note over C,AC: SetujuiPemeriksaanDto (paket_id for Pentas)

    AC->>JG: Validate JWT
    AC->>RG: Check ADMIN/SUPER_ADMIN role
    RG-->>AC: authorized

    AC->>AS: setujuiPemeriksaan(id, dto)
    AS->>PR: findUnique pengajuan
    PR->>DB: SELECT pengajuan
    DB-->>PR: pengajuan

    alt Pentas tanpa paket_id
        AS-->>AC: BadRequestException
        AC-->>C: 400 Bad Request
    end

    AS->>PR: update pengajuan
    Note over AS,PR: status_pemeriksaan: DISETUJUI, paket_id
    PR->>DB: UPDATE pengajuan
    DB-->>PR: pengajuan

    AS->>NS: kirim(user_id, "Pengajuan Disetujui")

    AS-->>AC: pengajuan
    AC-->>C: 200 OK

    Note over C,DB: Tolak Pemeriksaan
    C->>AC: PATCH /admin/pengajuan/:id/tolak
    Note over C,AC: TolakPemeriksaanDto + optional surat_penolakan

    AC->>AS: tolakPemeriksaan(id, dto, file)
    AS->>PR: findUnique pengajuan

    alt Ada file surat
        AS->>AS: Save file, set path
    end

    AS->>PR: update pengajuan
    Note over AS,PR: status_pemeriksaan: DITOLAK, catatan, surat
    PR->>DB: UPDATE pengajuan
    DB-->>PR: pengajuan

    AS->>NS: kirim(user_id, "Pengajuan Ditolak")

    AS-->>AC: pengajuan
    AC-->>C: 200 OK
```

### 4.2 Survey Lapangan (Hibah)

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant AC as AdminPengajuanController
    participant AS as AdminPengajuanService
    participant NS as NotifikasiService
    participant PR as PrismaService
    participant DB as Database

    Note over C,DB: Set Tanggal Survey
    C->>AC: POST /admin/pengajuan/:id/survey
    Note over C,AC: SetSurveyDto (tanggal_survey)

    AC->>AS: setSurvey(id, dto)
    AS->>PR: findUnique pengajuan
    PR->>DB: SELECT pengajuan
    DB-->>PR: pengajuan

    alt Bukan pengajuan Hibah
        AS-->>AC: BadRequestException
        AC-->>C: 400 Bad Request
    end

    AS->>PR: create survey_lapangan
    PR->>DB: INSERT INTO survey_lapangan
    DB-->>PR: survey

    AS->>NS: kirim(user_id, "Survey Dijadwalkan")

    AS-->>AC: pengajuan
    AC-->>C: 201 Created

    Note over C,DB: Selesaikan Survey
    C->>AC: PATCH /admin/pengajuan/:id/survey/selesai

    AC->>AS: selesaikanSurvey(id)
    AS->>PR: findUnique pengajuan + survey
    PR->>DB: SELECT pengajuan + survey
    DB-->>PR: pengajuan

    AS->>PR: update survey_lapangan
    Note over AS,PR: status: SELESAI
    PR->>DB: UPDATE survey_lapangan
    DB-->>PR: survey

    AS->>NS: kirim(user_id, "Survey Selesai")

    AS-->>AC: pengajuan
    AC-->>C: 200 OK

    Note over C,DB: Tolak Survey (Terminal)
    C->>AC: PATCH /admin/pengajuan/:id/survey/tolak
    Note over C,AC: TolakSurveyDto (catatan)

    AC->>AS: tolakSurvey(id, dto)
    AS->>PR: update survey + pengajuan
    Note over AS,PR: survey.status: DITOLAK, pengajuan.status: DITOLAK
    PR->>DB: UPDATE survey, pengajuan

    AS->>NS: kirim(user_id, "Survey Ditolak - Pengajuan Ditolak")

    AS-->>AC: pengajuan
    AC-->>C: 200 OK
```

### 4.3 Surat Persetujuan

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant AC as AdminPengajuanController
    participant AS as AdminPengajuanService
    participant NS as NotifikasiService
    participant PR as PrismaService
    participant DB as Database

    Note over C,DB: Upload Surat Persetujuan
    C->>AC: POST /admin/pengajuan/:id/surat-persetujuan
    Note over C,AC: multipart/form-data (surat_file + UploadSuratPersetujuanDto)

    AC->>AS: uploadSuratPersetujuan(id, dto, file)
    AS->>PR: findUnique pengajuan
    PR->>DB: SELECT pengajuan
    DB-->>PR: pengajuan

    alt Status pemeriksaan bukan DISETUJUI
        AS-->>AC: BadRequestException
        AC-->>C: 400 Bad Request
    end

    AS->>PR: upsert surat_persetujuan
    Note over AS,PR: file_path, tanggal_terbit, nomor_surat
    PR->>DB: INSERT/UPDATE surat_persetujuan
    DB-->>PR: surat

    AS->>NS: kirim(user_id, "Surat Persetujuan Tersedia")

    AS-->>AC: pengajuan
    AC-->>C: 200 OK

    Note over C,DB: Konfirmasi Surat Ditandatangani
    C->>AC: PATCH /admin/pengajuan/:id/surat-persetujuan/konfirmasi

    AC->>AS: konfirmasiSuratPersetujuan(id)
    AS->>PR: findUnique pengajuan + surat
    PR->>DB: SELECT pengajuan + surat
    DB-->>PR: pengajuan

    AS->>PR: update surat_persetujuan
    Note over AS,PR: status: DIKONFIRMASI, tanggal_konfirmasi
    PR->>DB: UPDATE surat_persetujuan
    DB-->>PR: surat

    AS->>PR: update pengajuan.status
    Note over AS,PR: status: DISETUJUI
    PR->>DB: UPDATE pengajuan

    AS->>NS: kirim(user_id, "Surat Dikonfirmasi")

    AS-->>AC: pengajuan
    AC-->>C: 200 OK
```

### 4.4 Review Laporan Kegiatan

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant AC as AdminPengajuanController
    participant AS as AdminPengajuanService
    participant NS as NotifikasiService
    participant PR as PrismaService
    participant DB as Database

    Note over C,DB: Setujui Laporan
    C->>AC: PATCH /admin/pengajuan/:id/laporan/setujui

    AC->>AS: setujuiLaporan(id)
    AS->>PR: findUnique pengajuan + laporan
    PR->>DB: SELECT pengajuan + laporan
    DB-->>PR: pengajuan

    alt Laporan belum diupload
        AS-->>AC: BadRequestException
        AC-->>C: 400 Bad Request
    end

    AS->>PR: update laporan_kegiatan
    Note over AS,PR: status: DISETUJUI
    PR->>DB: UPDATE laporan_kegiatan
    DB-->>PR: laporan

    AS->>NS: kirim(user_id, "Laporan Disetujui")

    AS-->>AC: pengajuan
    AC-->>C: 200 OK

    Note over C,DB: Tolak Laporan
    C->>AC: PATCH /admin/pengajuan/:id/laporan/tolak
    Note over C,AC: TolakLaporanDto (catatan_admin)

    AC->>AS: tolakLaporan(id, dto)
    AS->>PR: findUnique pengajuan + laporan

    AS->>PR: update laporan_kegiatan
    Note over AS,PR: status: DITOLAK, catatan_admin
    PR->>DB: UPDATE laporan_kegiatan
    DB-->>PR: laporan

    AS->>NS: kirim(user_id, "Laporan Ditolak - Mohon revisi")

    AS-->>AC: pengajuan
    AC-->>C: 200 OK
```

### 4.5 Pencairan Dana (Pentas)

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant AC as AdminPengajuanController
    participant AS as AdminPengajuanService
    participant NS as NotifikasiService
    participant PR as PrismaService
    participant DB as Database

    Note over C,DB: Upload Bukti Transfer
    C->>AC: POST /admin/pengajuan/:id/pencairan
    Note over C,AC: multipart/form-data (bukti_transfer + UploadBuktiPencairanDto)

    AC->>AS: uploadBuktiPencairan(id, dto, file)
    AS->>PR: findUnique pengajuan
    PR->>DB: SELECT pengajuan
    DB-->>PR: pengajuan

    alt Bukan pengajuan Pentas
        AS-->>AC: BadRequestException
        AC-->>C: 400 Bad Request
    end

    alt Laporan belum disetujui
        AS-->>AC: BadRequestException
        AC-->>C: 400 Bad Request
    end

    AS->>PR: upsert pencairan_dana
    Note over AS,PR: bukti_transfer, tanggal, total_dana
    PR->>DB: INSERT/UPDATE pencairan_dana
    DB-->>PR: pencairan

    AS->>NS: kirim(user_id, "Bukti Transfer Diupload")

    AS-->>AC: pengajuan
    AC-->>C: 200 OK

    Note over C,DB: Konfirmasi Pencairan Selesai
    C->>AC: PATCH /admin/pengajuan/:id/pencairan/selesai

    AC->>AS: selesaikanPencairan(id)
    AS->>PR: findUnique pengajuan + pencairan

    AS->>PR: update pencairan_dana
    Note over AS,PR: status: SELESAI
    PR->>DB: UPDATE pencairan_dana

    AS->>PR: update pengajuan
    Note over AS,PR: status: SELESAI
    PR->>DB: UPDATE pengajuan

    AS->>NS: kirim(user_id, "Pencairan Dana Selesai")

    AS-->>AC: pengajuan
    AC-->>C: 200 OK
```

### 4.6 Pengiriman Sarana (Hibah)

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant AC as AdminPengajuanController
    participant AS as AdminPengajuanService
    participant NS as NotifikasiService
    participant PR as PrismaService
    participant DB as Database

    C->>AC: POST /admin/pengajuan/:id/pengiriman
    Note over C,AC: multipart/form-data (bukti_pengiriman + UploadBuktiPengirimanDto)

    AC->>AS: uploadBuktiPengiriman(id, dto, file)
    AS->>PR: findUnique pengajuan
    PR->>DB: SELECT pengajuan
    DB-->>PR: pengajuan

    alt Bukan pengajuan Hibah
        AS-->>AC: BadRequestException
        AC-->>C: 400 Bad Request
    end

    alt Laporan belum disetujui
        AS-->>AC: BadRequestException
        AC-->>C: 400 Bad Request
    end

    AS->>PR: upsert pengiriman_sarana
    Note over AS,PR: bukti_pengiriman, tanggal, catatan
    PR->>DB: INSERT/UPDATE pengiriman_sarana
    DB-->>PR: pengiriman

    AS->>PR: update pengajuan
    Note over AS,PR: status: SELESAI
    PR->>DB: UPDATE pengajuan

    AS->>NS: kirim(user_id, "Sarana Prasarana Dikirim")

    AS-->>AC: pengajuan
    AC-->>C: 200 OK
```

---

## 5. Admin Fasilitasi Module

### 5.1 Kelola Jenis Fasilitasi

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant AC as AdminFasilitasiController
    participant AS as AdminFasilitasiService
    participant PR as PrismaService
    participant DB as Database

    Note over C,DB: Get Fixed Master Jenis (Pentas/Hibah)
    C->>AC: GET /admin/fasilitasi
    AC->>AS: findAll()
    AS->>PR: findMany jenis_fasilitasi
    Note over AS,PR: filter jenis_id IN (1,2)
    PR->>DB: SELECT jenis + paket_fasilitasi
    DB-->>PR: jenis list
    PR-->>AS: jenis list
    AS-->>AC: jenis list
    AC-->>C: 200 OK

    Note over C,AC: Create/Update/Delete jenis endpoint tidak tersedia
```

### 5.2 Kelola Paket Fasilitasi

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant AC as AdminFasilitasiController
    participant AS as AdminFasilitasiService
    participant PR as PrismaService
    participant DB as Database

    Note over C,DB: Create Paket
    C->>AC: POST /admin/fasilitasi/:jenis_id/paket
    Note over C,AC: CreatePaketDto (nama, kuota, nilai_bantuan)

    AC->>AS: createPaket(jenisId, dto)
    AS->>PR: findUnique jenis_fasilitasi
    PR->>DB: SELECT * FROM jenis_fasilitasi
    DB-->>PR: jenis | null

    alt Jenis tidak ditemukan
        AS-->>AC: NotFoundException
        AC-->>C: 404 Not Found
    end

    AS->>PR: create paket_fasilitasi
    PR->>DB: INSERT INTO paket_fasilitasi
    DB-->>PR: paket
    PR-->>AS: paket
    AS-->>AC: paket
    AC-->>C: 201 Created

    Note over C,DB: Update Paket
    C->>AC: PATCH /admin/fasilitasi/paket/:paket_id
    Note over C,AC: UpdatePaketDto

    AC->>AS: updatePaket(paketId, dto)
    AS->>PR: update paket_fasilitasi
    PR->>DB: UPDATE paket_fasilitasi
    DB-->>PR: paket
    AS-->>AC: paket
    AC-->>C: 200 OK

    Note over C,DB: Delete Paket
    C->>AC: DELETE /admin/fasilitasi/paket/:paket_id

    AC->>AS: deletePaket(paketId)
    AS->>PR: update paket_fasilitasi
    Note over AS,PR: Set deleted_at = new Date()
    PR->>DB: UPDATE paket_fasilitasi SET deleted_at
    DB-->>PR: deleted
    AS-->>AC: {message: "Paket dihapus"}
    AC-->>C: 200 OK
```

### 5.3 Upload Template

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant AC as AdminFasilitasiController
    participant AS as AdminFasilitasiService
    participant US as UploadService
    participant PR as PrismaService
    participant DB as Database

    C->>AC: POST /admin/fasilitasi/:jenis_id/template/proposal
    Note over C,AC: multipart/form-data (file)

    AC->>AS: uploadTemplate(jenisId, 'proposal', file)

    alt File tidak ada
        AS-->>AC: BadRequestException
        AC-->>C: 400 Bad Request
    end

    AS->>PR: findUnique jenis_fasilitasi
    PR->>DB: SELECT * FROM jenis_fasilitasi
    DB-->>PR: jenis | null

    alt Jenis tidak ditemukan
        AS-->>AC: NotFoundException
        AC-->>C: 404 Not Found
    end

    alt Ada file lama
        AS->>US: deleteFile(oldPath)
    end

    AS->>US: buildFilePath(destination, filename)
    US-->>AS: newPath

    AS->>PR: update jenis_fasilitasi
    Note over AS,PR: template_proposal_file: newPath
    PR->>DB: UPDATE jenis_fasilitasi
    DB-->>PR: jenis
    PR-->>AS: jenis
    AS-->>AC: jenis
    AC-->>C: 200 OK
```

### 5.4 Get Detail Jenis with Quota

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant AC as AdminFasilitasiController
    participant AS as AdminFasilitasiService
    participant PR as PrismaService
    participant DB as Database

    C->>AC: GET /admin/fasilitasi/:jenis_id/kuota
    AC->>AS: findKuotaByJenis(jenis_id)
    AS->>PR: findUnique jenis_fasilitasi
    PR->>DB: SELECT * FROM jenis_fasilitasi
    DB-->>PR: jenis | null

    alt Jenis tidak ditemukan
        AS-->>AC: NotFoundException
        AC-->>C: 404 Not Found
    else Sukses
        AS->>PR: findMany paket_fasilitasi (where jenis_id and deleted_at is null)
        PR->>DB: SELECT * FROM paket_fasilitasi JOIN COUNT(pengajuan)
        DB-->>PR: pakets
        PR-->>AS: pakets
        AS-->>AC: pakets
        AC-->>C: 200 OK
    end
```

---

## 6. Admin Account Module

### 6.1 Kelola Akun Admin

```mermaid
sequenceDiagram
    participant C as Super Admin Client
    participant JG as JwtAuthGuard
    participant RG as RolesGuard
    participant AC as AdminAccountController
    participant AS as AdminAccountService
    participant PR as PrismaService
    participant DB as Database

    Note over C,DB: Get All Admins
    C->>AC: GET /admin/pengaturan-akun/admins
    AC->>JG: Validate JWT
    AC->>RG: Check SUPER_ADMIN role
    RG-->>AC: authorized

    AC->>AS: findAllAdmins()
    AS->>PR: findMany users (role: ADMIN)
    PR->>DB: SELECT * FROM users WHERE role = 'ADMIN'
    DB-->>PR: admins
    PR-->>AS: admins (tanpa password_hash)
    AS-->>AC: admins
    AC-->>C: 200 OK

    Note over C,DB: Create Admin
    C->>AC: POST /admin/pengaturan-akun/admins
    Note over C,AC: CreateAdminAccountDto (email, first_name, last_name)

    AC->>AS: createAdmin(dto)
    AS->>PR: findUnique(email)
    PR->>DB: SELECT * FROM users WHERE email
    DB-->>PR: user | null

    alt Email sudah ada
        AS-->>AC: ConflictException
        AC-->>C: 409 Conflict
    end

    AS->>AS: bcrypt.hash(DEFAULT_PASSWORD)
    AS->>PR: create user
    Note over AS,PR: role: ADMIN, provider: LOCAL
    PR->>DB: INSERT INTO users
    DB-->>PR: admin
    PR-->>AS: admin (tanpa password_hash)
    AS-->>AC: admin
    AC-->>C: 201 Created

    Note over C,DB: Update Admin
    C->>AC: PATCH /admin/pengaturan-akun/admins/:user_id
    Note over C,AC: UpdateAdminAccountDto

    AC->>AS: updateAdmin(userId, dto)
    AS->>PR: findUnique(user_id, role: ADMIN)

    alt Admin tidak ditemukan
        AS-->>AC: NotFoundException
        AC-->>C: 404 Not Found
    end

    AS->>PR: update user
    PR->>DB: UPDATE users
    DB-->>PR: admin
    AS-->>AC: admin
    AC-->>C: 200 OK

    Note over C,DB: Delete Admin
    C->>AC: DELETE /admin/pengaturan-akun/admins/:user_id

    AC->>AS: deleteAdmin(userId)
    AS->>PR: delete user
    PR->>DB: DELETE FROM users WHERE user_id AND role = 'ADMIN'
    DB-->>PR: deleted
    AS-->>AC: {message: "Admin dihapus"}
    AC-->>C: 200 OK
```

### 6.2 Reset Password Admin

```mermaid
sequenceDiagram
    participant C as Super Admin Client
    participant AC as AdminAccountController
    participant AS as AdminAccountService
    participant CF as ConfigService
    participant PR as PrismaService
    participant DB as Database

    C->>AC: PATCH /admin/pengaturan-akun/admins/:user_id/reset-password

    AC->>AS: resetAdminPassword(userId)
    AS->>PR: findUnique(user_id, role: ADMIN)
    PR->>DB: SELECT * FROM users
    DB-->>PR: admin | null

    alt Admin tidak ditemukan
        AS-->>AC: NotFoundException
        AC-->>C: 404 Not Found
    end

    AS->>CF: get(ADMIN_DEFAULT_PASSWORD)
    CF-->>AS: defaultPassword

    AS->>AS: bcrypt.hash(defaultPassword)

    AS->>PR: update user
    Note over AS,PR: password_hash: hashed default password
    PR->>DB: UPDATE users SET password_hash
    DB-->>PR: admin
    PR-->>AS: admin
    AS-->>AC: {message: "Password berhasil direset"}
    AC-->>C: 200 OK
```

---

## 7. Notifikasi Module

### 7.1 Kirim Notifikasi

```mermaid
sequenceDiagram
    participant Sys as System/Service
    participant NS as NotifikasiService
    participant PR as PrismaService
    participant DB as Database

    Note over Sys,DB: Kirim ke User Spesifik
    Sys->>NS: kirim(userId, judul, pesan)
    NS->>PR: create notifikasi
    PR->>DB: INSERT INTO notifikasi
    DB-->>PR: notifikasi
    PR-->>NS: notifikasi
    NS-->>Sys: notifikasi

    Note over Sys,DB: Kirim ke Admin & Super Admin
    Sys->>NS: kirimKeAdminDanSuperAdmin(judul, pesan, dariUserId)

    opt dariUserId provided
        NS->>NS: resolveUserDisplayName(dariUserId)
        NS->>PR: findUnique user
        PR->>DB: SELECT first_name, last_name, email
        DB-->>PR: user
        PR-->>NS: user
        NS->>NS: Format judul & pesan with sender name
    end

    NS->>PR: findMany users (role in ADMIN, SUPER_ADMIN)
    PR->>DB: SELECT user_id FROM users WHERE role IN (...)
    DB-->>PR: target users
    PR-->>NS: targets

    NS->>PR: createMany notifikasi
    Note over NS,PR: One notification per target user
    PR->>DB: INSERT INTO notifikasi (batch)
    DB-->>PR: count
    PR-->>NS: created
    NS-->>Sys: void
```

### 7.2 Baca Notifikasi

```mermaid
sequenceDiagram
    participant C as Client
    participant JG as JwtAuthGuard
    participant NC as NotifikasiController
    participant NS as NotifikasiService
    participant PR as PrismaService
    participant DB as Database

    Note over C,DB: Get My Notifications
    C->>NC: GET /notifikasi
    NC->>JG: Validate JWT
    JG-->>NC: req.user (user_id)

    NC->>NS: findByUser(userId)
    NS->>PR: findMany notifikasi
    PR->>DB: SELECT * FROM notifikasi WHERE user_id ORDER BY created_at DESC
    DB-->>PR: notifikasi[]
    PR-->>NS: notifikasi[]

    alt Tidak ada notifikasi
        NS-->>NC: {message: "Tidak ada notifikasi", data: []}
    else Ada notifikasi
        NS-->>NC: {total, data: notifikasi[]}
    end
    NC-->>C: 200 OK

    Note over C,DB: Baca Satu Notifikasi
    C->>NC: PATCH /notifikasi/:id/baca
    NC->>JG: Validate JWT
    JG-->>NC: req.user (user_id)

    NC->>NS: bacaNotifikasi(notifikasiId, userId)
    NS->>PR: updateMany
    Note over NS,PR: WHERE notifikasi_id AND user_id
    PR->>DB: UPDATE notifikasi SET status_baca = true
    DB-->>PR: count
    PR-->>NS: {count}
    NS-->>NC: {count}
    NC-->>C: 200 OK

    Note over C,DB: Baca Semua Notifikasi
    C->>NC: PATCH /notifikasi/baca-semua
    NC->>JG: Validate JWT
    JG-->>NC: req.user (user_id)

    NC->>NS: bacaSemua(userId)
    NS->>PR: updateMany
    Note over NS,PR: WHERE user_id AND status_baca = false
    PR->>DB: UPDATE notifikasi SET status_baca = true
    DB-->>PR: count
    PR-->>NS: {count}
    NS-->>NC: {count}
    NC-->>C: 200 OK
```

---

## 8. Admin Lembaga Module

### 8.1 List All Lembaga

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant JG as JwtAuthGuard
    participant RG as RolesGuard
    participant AL as AdminLembagaController
    participant AS as AdminLembagaService
    participant PR as PrismaService
    participant DB as Database

    C->>AL: GET /admin/lembaga
    AL->>JG: Validate JWT
    AL->>RG: Check ADMIN/SUPER_ADMIN role
    RG-->>AL: authorized

    AL->>AS: findAllLembaga()
    AS->>PR: findMany lembaga_budaya (joined with users)
    PR->>DB: SELECT * FROM lembaga_budaya
    DB-->>PR: lembagas
    PR-->>AS: lembagas
    AS->>AS: Map isLembagaActive status
    AS-->>AL: lembagas mapped
    AL-->>C: 200 OK
```

### 8.2 Detail Lembaga

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant JG as JwtAuthGuard
    participant AL as AdminLembagaController
    participant AS as AdminLembagaService
    participant PR as PrismaService
    participant DB as Database

    C->>AL: GET /admin/lembaga/:id
    AL->>JG: Validate JWT
    JG-->>AL: req.user

    AL->>AS: findLembagaById(id)
    AS->>PR: findUnique lembaga_budaya (join users, kepala_lembaga, pengajuan)
    PR->>DB: SELECT * FROM lembaga_budaya WHERE lembaga_id
    DB-->>PR: lembaga | null

    alt Lembaga tidak ditemukan
        PR-->>AS: null
        AS-->>AL: NotFoundException
        AL-->>C: 404 Not Found
    else Sukses
        AS->>AS: Compile statistics and riwayat lists
        AS-->>AL: lembaga detail with statistics
        AL-->>C: 200 OK
    end
```

### 8.3 Edit Lembaga Info

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant JG as JwtAuthGuard
    participant AL as AdminLembagaController
    participant AS as AdminLembagaService
    participant US as UploadService
    participant PR as PrismaService
    participant DB as Database

    C->>AL: PATCH /admin/lembaga/:id/informasi
    Note over C,AL: multipart/form-data (UpdateAdminLembagaDto + sertifikat_file, file_ktp)

    AL->>JG: Validate JWT
    JG-->>AL: req.user

    AL->>AS: updateLembagaInfo(id, dto, files)
    AS->>PR: findUnique lembaga_budaya
    PR->>DB: SELECT * FROM lembaga_budaya
    DB-->>PR: lembaga | null

    alt Lembaga tidak ditemukan
        AS-->>AL: NotFoundException
        AL-->>C: 404 Not Found
    else Email dirubah dan sudah terdaftar oleh user lain
        AS->>PR: check duplicate email
        AS-->>AL: ConflictException
        AL-->>C: 409 Conflict
    else NIK lembaga dirubah
        AS-->>AL: ForbiddenException
        AL-->>C: 403 Forbidden
    else Sukses
        opt files provided
            AS->>US: moveMulterFileToFolder()
        end
        AS->>PR: transaction (update users, kepala_lembaga, lembaga_budaya, sertifikat_nik)
        PR->>DB: UPDATE users, kepala_lembaga, lembaga_budaya, sertifikat_nik
        DB-->>PR: updated lembaga
        AS-->>AL: updated lembaga
        AL-->>C: 200 OK
    end
```

### 8.4 Update Lembaga Avatar

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant JG as JwtAuthGuard
    participant AL as AdminLembagaController
    participant AS as AdminLembagaService
    participant US as UploadService
    participant PR as PrismaService
    participant DB as Database

    C->>AL: PATCH /admin/lembaga/:id/avatar
    Note over C,AL: multipart/form-data (avatar)

    AL->>JG: Validate JWT
    JG-->>AL: req.user

    alt File avatar tidak dikirim
        AL-->>C: 400 Bad Request
    else Sukses
        AL->>AS: updateAvatar(id, file)
        AS->>PR: findUnique lembaga
        PR->>DB: SELECT * FROM lembaga_budaya
        DB-->>PR: lembaga
        AS->>US: buildFilePathFromMulter(file)
        US-->>AS: avatarPath
        AS->>PR: update user avatar_file
        PR->>DB: UPDATE users SET avatar_file
        DB-->>PR: updated
        AS-->>AL: {message: "Avatar berhasil diperbarui", avatar_file}
        AL-->>C: 200 OK
    end
```

### 8.5 Change Lembaga Password

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant JG as JwtAuthGuard
    participant AL as AdminLembagaController
    participant AS as AdminLembagaService
    participant PR as PrismaService
    participant DB as Database

    C->>AL: PATCH /admin/lembaga/:id/password
    Note over C,AL: UpdateAdminLembagaPasswordDto (password, confirm_password)

    AL->>JG: Validate JWT
    JG-->>AL: req.user

    alt Password dan confirm_password tidak cocok
        AL-->>C: 400 Bad Request
    else Sukses Validasi Awal
        AL->>AS: updatePassword(id, dto)
        AS->>PR: findUnique lembaga
        PR->>DB: SELECT * FROM lembaga_budaya
        DB-->>PR: lembaga | null
        alt Lembaga tidak ditemukan
            PR-->>AS: null
            AS-->>AL: NotFoundException
            AL-->>C: 404 Not Found
        else Sukses
            AS->>AS: bcrypt.hash(password)
            AS->>PR: update user password hash
            PR->>DB: UPDATE users SET password_hash
            DB-->>PR: updated
            AS-->>AL: {message: "Password berhasil diperbarui"}
            AL-->>C: 200 OK
        end
    end
```

### 8.6 Delete Lembaga

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant JG as JwtAuthGuard
    participant AL as AdminLembagaController
    participant AS as AdminLembagaService
    participant PR as PrismaService
    participant DB as Database

    C->>AL: DELETE /admin/lembaga/:id

    AL->>JG: Validate JWT
    JG-->>AL: req.user

    AL->>AS: deleteLembaga(id)
    AS->>PR: findUnique lembaga
    PR->>DB: SELECT * FROM lembaga_budaya
    DB-->>PR: lembaga | null

    alt Lembaga tidak ditemukan
        PR-->>AS: null
        AS-->>AL: NotFoundException
        AL-->>C: 404 Not Found
    else Sukses
        AS->>PR: delete user (Cascade deletes lembaga, kepala, pengajuan, etc)
        PR->>DB: DELETE FROM users WHERE user_id
        DB-->>PR: deleted
        AS-->>AL: {message: "Akun lembaga berhasil dihapus"}
        AL-->>C: 200 OK
    end
```

---

## 9. Analytics Module

### 9.1 Get Analytics Metrics

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant JG as JwtAuthGuard
    participant APC as AdminPengajuanController
    participant AS as AdminPengajuanService
    participant AQS as AdminPengajuanQueryService
    participant ANYS as AnalyticsService
    participant PR as PrismaService
    participant DB as Database

    C->>APC: GET /admin/pengajuan/dashboard
    Note over C,APC: QueryParams (FilterPengajuanDto: start_date, end_date)

    APC->>JG: Validate JWT
    JG-->>APC: req.user

    APC->>AS: getDashboard(filter)
    AS->>AQS: getDashboard(filter)

    par Parallel Counts
        AQS->>PR: count total pengajuan
        PR->>DB: SELECT COUNT(*) FROM pengajuan
        DB-->>PR: total
        
        AQS->>PR: count status PENDING / DALAM_PROSES
        PR->>DB: SELECT COUNT(*) FROM pengajuan WHERE status
        DB-->>PR: pending
        
        AQS->>PR: count verified NIK (jumlah_nik_terdaftar)
        PR->>DB: SELECT COUNT(*) FROM lembaga_budaya WHERE status_verifikasi
        DB-->>PR: verified_nik
        
        AQS->>ANYS: countVisits(start_date, end_date)
        ANYS->>PR: count visits from web_visits
        PR->>DB: SELECT COUNT(*) FROM web_visits
        DB-->>PR: count_web_visits
        PR-->>ANYS: count_web_visits
        ANYS-->>AQS: jumlah_kunjungan_web
        
        AQS->>PR: findMany latest 10 submissions (daftar_terbaru)
        PR->>DB: SELECT * FROM pengajuan ORDER BY tanggal_pengajuan DESC LIMIT 10
        DB-->>PR: latest_list
    end

    AQS-->>AS: compiled dashboard metrics
    AS-->>APC: compiled dashboard metrics
    APC-->>C: 200 OK
```

---

## Legend

| Symbol | Meaning |
| --- | --- |
| `C` | Client (Frontend/Mobile App) |
| `JG` | JwtAuthGuard |
| `RG` | RolesGuard |
| `*Controller` | NestJS Controller |
| `*Service` | NestJS Service |
| `PR/PS` | PrismaService |
| `DB` | PostgreSQL Database |
| `NS` | NotifikasiService |
| `US` | UploadService |
| `MS` | MailService |
| `JWT` | JwtService |
| `CF` | ConfigService |

## Status Values

### Pengajuan Status

- `DALAM_PROSES` - Sedang diproses
- `DISETUJUI` - Disetujui
- `DITOLAK` - Ditolak
- `SELESAI` - Selesai
- `DIBATALKAN` - Dibatalkan oleh user

### Status Pemeriksaan

- `DALAM_PROSES` - Menunggu pemeriksaan
- `DISETUJUI` - Pemeriksaan disetujui
- `DITOLAK` - Pemeriksaan ditolak

### Status Verifikasi (Sertifikat NIK)

- `PENDING` - Menunggu verifikasi
- `VERIFIED` - Terverifikasi
- `REJECTED` - Ditolak
