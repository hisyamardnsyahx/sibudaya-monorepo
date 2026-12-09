# Development 2 - Authentication and User Management

Dokumen ini memuat kerangka tech plan untuk Development 2 dengan fokus pada:

- Sequence Diagram
- API Specification

## Auth Module

### Register

#### Overview

Modul registrasi membuat akun user baru menggunakan email dan password, lalu langsung mengembalikan access token dan refresh token.

#### Tujuan

- Menyediakan endpoint pendaftaran akun user baru.
- Memastikan email unik dan password tervalidasi.
- Menyimpan password dalam bentuk hash.
- Mengembalikan token autentikasi setelah registrasi berhasil.

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant C as Client
    participant AC as AuthController
    participant AS as AuthService
    participant PS as PrismaService
    participant DB as Database

    C->>AC: POST /api/v1/auth/register
    Note over C,AC: RegisterDto (first_name, last_name, address, email, no_telp, password, confirm_password)

    AC->>AS: register(dto)
    AS->>PS: findUnique(email)
    PS->>DB: SELECT * FROM users WHERE email
    DB-->>PS: user | null
    PS-->>AS: existing user | null

    alt Email sudah terdaftar
        AS-->>AC: ConflictException
        AC-->>C: 409 Conflict
    else Password tidak cocok
        AS-->>AC: BadRequestException
        AC-->>C: 400 Bad Request
    else Sukses
        AS->>AS: bcrypt.hash(password, SALT_ROUNDS=12)
        AS->>PS: create(userData)
        PS->>DB: INSERT INTO users
        DB-->>PS: new user
        PS-->>AS: user
        AS->>AS: generateTokens(payload)
        AS-->>AC: {access_token, refresh_token, user}
        AC->>AC: setAuthCookies(response)
        AC-->>C: 201 Created
    end
```

#### API Specification

##### Endpoint: User Register

##### Request

- Method: `POST`
- URL: `/api/v1/auth/register`
- Auth: `Public`
- Rate limit: `5 requests / 60 seconds`

Headers:

```json
{
  "Content-Type": "application/json"
}
```

Body:

```json
{
  "first_name": "Budi",
  "last_name": "Santoso",
  "address": "Jl. Merdeka No. 1, Yogyakarta",
  "email": "budi@example.com",
  "no_telp": "081234567890",
  "password": "Password123!",
  "confirm_password": "Password123!"
}
```

Validasi field:

- `first_name`: wajib, string, max 100.
- `last_name`: wajib, string, max 100.
- `address`: wajib, string.
- `email`: wajib, format email valid.
- `no_telp`: wajib, string, max 20.
- `password`: wajib, string, min 8, max 64.
- `confirm_password`: wajib, string.

##### Response - Success (201 Created)

```json
{
  "access_token": "<jwt_access_token>",
  "refresh_token": "<jwt_refresh_token>",
  "user": {
    "user_id": "uuid",
    "email": "budi@example.com",
    "role": "USER",
    "provider": "LOCAL",
    "created_at": "2026-04-16T10:30:00.000Z",
    "first_name": "Budi",
    "last_name": "Santoso",
    "no_telp": "081234567890",
    "address": "Jl. Merdeka No. 1, Yogyakarta"
  }
}
```

Cookie yang di-set saat sukses:

| Cookie          | Attributes                                      |
| --------------- | ----------------------------------------------- |
| `access_token`  | HttpOnly, SameSite=lax, path=/, maxAge 15 menit |
| `refresh_token` | HttpOnly, SameSite=lax, path=/, maxAge 7 hari   |

##### Error Codes

| HTTP Code | Message                                      | Description                     |
| --------- | -------------------------------------------- | ------------------------------- |
| 400       | Password dan konfirmasi password tidak cocok | Password dan confirm tidak sama |
| 400       | Format email tidak valid                     | Gagal validasi DTO              |
| 409       | Email sudah terdaftar                        | Email sudah ada di database     |
| 429       | Too Many Requests                            | Kena throttle register          |
| 500       | Internal server error                        | Error internal server           |

##### Error Response Format

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Password dan konfirmasi password tidak cocok",
  "path": "/api/v1/auth/register",
  "timestamp": "2026-04-16T10:30:00.000Z"
}
```

### Login (Email / Password)

#### Overview

Modul login email/password menggunakan `LocalAuthGuard` dan `LocalStrategy` untuk memvalidasi kredensial sebelum mengeluarkan token sesi.

#### Tujuan

- Memastikan hanya user dengan kredensial valid yang dapat login.
- Menghasilkan `access_token` dan `refresh_token` untuk sesi user.
- Menyimpan token ke cookie HttpOnly demi keamanan.

#### Sequence Diagram

```mermaid
sequenceDiagram
  participant C as Client
  participant AC as AuthController
  participant LG as LocalAuthGuard
  participant LS as LocalStrategy
  participant AS as AuthService
  participant PS as PrismaService
  participant DB as Database

  C->>AC: POST /api/v1/auth/login
  Note over C,AC: LoginDto (email, password)

  AC->>LG: Guard validation
  LG->>LS: validate(email, password)
  LS->>AS: validateUser(email, password)
  AS->>PS: findUnique(email)
  PS->>DB: SELECT users by email
  DB-->>PS: user | null

  alt User tidak ditemukan / tidak punya password_hash
    AS-->>LS: null
    LS-->>LG: UnauthorizedException
    LG-->>C: 401 Unauthorized
  else User ditemukan
    AS->>AS: bcrypt.compare(password, password_hash)
    alt Password salah
      AS-->>LS: null
      LS-->>LG: UnauthorizedException
      LG-->>C: 401 Unauthorized
    else Password benar
      AS-->>LS: SafeUser
      LS-->>LG: req.user
      LG-->>AC: proceed
      AC->>AS: login(req.user)
      AS->>AS: generateTokens(payload)
      AS-->>AC: {access_token, refresh_token, user}
      AC->>AC: setAuthCookies(response)
      AC-->>C: 200 OK
    end
  end
```

#### API Specification

##### Endpoint: Login (Email / Password)

##### Request

- Method: `POST`
- URL: `/api/v1/auth/login`
- Auth: `Public`
- Rate limit: `10 requests / 60 seconds`

Headers:

```json
{
  "Content-Type": "application/json"
}
```

Body:

```json
{
  "email": "budi@example.com",
  "password": "Password123!"
}
```

Validasi field:

- `email`: wajib, format email valid.
- `password`: wajib, string.

##### Response - Success (200 OK)

```json
{
  "access_token": "<jwt_access_token>",
  "refresh_token": "<jwt_refresh_token>",
  "user": {
    "user_id": "uuid",
    "email": "budi@example.com",
    "role": "USER",
    "provider": "LOCAL",
    "created_at": "2026-04-16T10:30:00.000Z",
    "first_name": "Budi",
    "last_name": "Santoso",
    "no_telp": "081234567890",
    "address": "Jl. Merdeka No. 1, Yogyakarta"
  }
}
```

Cookie yang di-set saat sukses:

| Cookie          | Attributes                                      |
| --------------- | ----------------------------------------------- |
| `access_token`  | HttpOnly, SameSite=lax, path=/, maxAge 15 menit |
| `refresh_token` | HttpOnly, SameSite=lax, path=/, maxAge 7 hari   |

##### Error Codes

| HTTP Code | Message                   | Description            |
| --------- | ------------------------- | ---------------------- |
| 400       | Format email tidak valid  | Gagal validasi DTO     |
| 401       | Email atau password salah | Kredensial tidak valid |
| 429       | Too Many Requests         | Kena throttle login    |
| 500       | Internal server error     | Error internal server  |

### Google OAuth

#### Overview

Modul Google OAuth menyediakan login alternatif melalui akun Google. Endpoint callback akan mengatur cookie token lalu melakukan redirect ke frontend callback URL.

#### Tujuan

- Menyediakan login tanpa password menggunakan akun Google.
- Membuat akun baru otomatis jika email Google belum terdaftar.
- Menghasilkan token login yang sama dengan alur login biasa.

#### Sequence Diagram

```mermaid
sequenceDiagram
  participant C as Client
  participant AC as AuthController
  participant GG as GoogleAuthGuard
  participant GS as GoogleStrategy
  participant AS as AuthService
  participant PS as PrismaService
  participant DB as Database

### Refresh Token

#### Overview

Modul refresh token menukar refresh token valid menjadi access token baru tanpa perlu login ulang.

#### Tujuan

- Menjaga sesi user tetap aktif tanpa meminta login ulang.
- Memvalidasi refresh token sebelum menerbitkan access token baru.
- Mendukung input token dari body request atau cookie.

#### Sequence Diagram

```mermaid
sequenceDiagram
  participant C as Client
  participant AC as AuthController
  participant AS as AuthService
  participant JWT as JwtService
  participant PS as PrismaService
  participant DB as Database

  C->>AC: POST /api/v1/auth/refresh
  Note over C,AC: refresh_token dari body atau cookie

  AC->>AC: resolve effectiveRefreshToken
  AC->>AS: refreshTokens(token)
  AS->>JWT: verify(token, JWT_REFRESH_SECRET)

  alt Token invalid/expired
    JWT-->>AS: Error
    AS-->>AC: UnauthorizedException
    AC-->>C: 401 Unauthorized
  else Token valid
    JWT-->>AS: payload(sub,email,role)
    AS->>PS: findUnique(user_id)
    PS->>DB: SELECT users by user_id
    DB-->>PS: user | null

    alt User tidak ditemukan
      AS-->>AC: UnauthorizedException
      AC-->>C: 401 Unauthorized
    else User ditemukan
      AS->>JWT: sign(new payload, JWT_SECRET)
      JWT-->>AS: access_token baru
      AS-->>AC: {access_token}
      AC->>AC: setAuthCookies(access_token)
      AC-->>C: 200 OK
    end
  end
```

#### API Specification

##### Endpoint: Refresh Token

##### Request

- Method: `POST`
- URL: `/api/v1/auth/refresh`
- Auth: `Public (using refresh token)`
- Rate limit: `20 requests / 60 seconds`

Headers:

```json
{
  "Content-Type": "application/json"
}
```

Body (opsional jika token sudah ada di cookie):

```json
{
  "refresh_token": "<jwt_refresh_token>"
}
```

##### Response - Success (200 OK)

```json
{
  "access_token": "<jwt_access_token_baru>"
}
```

Catatan:

- `access_token` baru juga akan di-set ke cookie `access_token`.

##### Error Codes

| HTTP Code | Message                                      | Description                     |
| --------- | -------------------------------------------- | ------------------------------- |
| 401       | Refresh token tidak valid atau sudah expired | Refresh token invalid/expired   |
| 401       | User tidak ditemukan                         | User pada token sudah tidak ada |
| 429       | Too Many Requests                            | Kena throttle refresh           |
| 500       | Internal server error                        | Error internal server           |

### Reset Password

#### Overview

Modul reset password terdiri dari dua endpoint: `forgot-password` untuk membuat token reset, dan `reset-password` untuk mengganti password menggunakan token.

#### Tujuan

- Menyediakan mekanisme pemulihan akun berbasis token sementara.
- Mencegah email enumeration dengan response sukses generik.
- Memastikan token reset tervalidasi sebelum update password.

#### Sequence Diagram

```mermaid
sequenceDiagram
  participant C as Client
  participant AC as AuthController
  participant AS as AuthService
  participant MS as MailService
  participant JWT as JwtService
  participant PS as PrismaService
  participant DB as Database

  Note over C,DB: Forgot Password
  C->>AC: POST /api/v1/auth/forgot-password
  AC->>AS: forgotPassword(email)
  AS->>PS: findUnique(email)
  PS->>DB: SELECT users by email
  DB-->>PS: user | null

  alt User tidak ditemukan
    AS-->>AC: generic success message
    AC-->>C: 200 OK
  else User valid
    AS->>JWT: sign(reset payload, 30m)
    JWT-->>AS: reset_token
    AS->>MS: sendResetPasswordEmail(email, token)
    MS-->>AS: sent
    AS-->>AC: generic success message
    AC-->>C: 200 OK
  end

  Note over C,DB: Reset Password
  C->>AC: POST /api/v1/auth/reset-password
  AC->>AS: resetPassword(token, newPassword)
  AS->>JWT: verify(token, JWT_SECRET)

  alt Token invalid/expired
    JWT-->>AS: Error
    AS-->>AC: UnauthorizedException
    AC-->>C: 401 Unauthorized
  else Token valid
    AS->>AS: validate payload.type=password_reset
    AS->>AS: bcrypt.hash(newPassword)
    AS->>PS: update users.password_hash
    PS->>DB: UPDATE users
    DB-->>PS: updated
    AS-->>AC: {message: Password berhasil direset}
    AC-->>C: 200 OK
  end
```

#### API Specification

##### Endpoint: Forgot and Reset Password

##### Request

- Method: `POST`
- URL: `/api/v1/auth/forgot-password`
- Auth: `Public`
- Rate limit: `5 requests / 60 seconds`

Body:

```json
{
  "email": "budi@example.com"
}
```

##### Response - Success (200 OK)

```json
{
  "message": "Jika email terdaftar, link reset password akan dikirim ke email kamu."
}
```

##### Endpoint: Reset Password

##### Request

- Method: `POST`
- URL: `/api/v1/auth/reset-password`
- Auth: `Public`
- Rate limit: `5 requests / 60 seconds`

Body:

```json
{
  "token": "<reset_token>",
  "newPassword": "NewPassword123!"
}
```

##### Response - Success (200 OK)

```json
{
  "message": "Password berhasil direset"
}
```

##### Error Codes

| HTTP Code | Message                                    | Description                               |
| --------- | ------------------------------------------ | ----------------------------------------- |
| 400       | Akun Google tidak menggunakan password     | Forgot password untuk akun Google ditolak |
| 400       | Password minimal 8 karakter                | Gagal validasi DTO reset password         |
| 401       | Token reset tidak valid atau sudah expired | Token reset invalid/expired               |
| 401       | Token tidak valid                          | Payload token tidak sesuai tipe reset     |
| 429       | Too Many Requests                          | Kena throttle forgot/reset password       |
| 500       | Internal server error                      | Error internal server                     |

---

## Admin Fasilitasi Module

### Kelola Jenis Fasilitasi

#### Overview

Submodul ini mengelola dua master data: daftar jenis fasilitasi terkelola (`GET /admin/fasilitasi`) dan CRUD `jenis_lembaga`.

#### Tujuan

- Menyediakan data referensi jenis fasilitasi untuk admin.
- Mengelola master `jenis_lembaga` yang dipakai oleh `lembaga_budaya`.
- Menjaga integritas data saat update/hapus.

#### Sequence Diagram

```mermaid
sequenceDiagram
  participant C as Admin Client
  participant AC as AdminFasilitasiController
  participant AS as AdminFasilitasiService
  participant PR as PrismaService
  participant DB as Database

  Note over C,DB: List jenis fasilitasi terkelola
  C->>AC: GET /api/v1/admin/fasilitasi
  AC->>AS: findAll()
  AS->>PR: findMany jenis_fasilitasi + paket
  PR->>DB: SELECT jenis_fasilitasi
  DB-->>PR: data
  AS-->>AC: data
  AC-->>C: 200 OK

  Note over C,DB: Create jenis lembaga
  C->>AC: POST /api/v1/admin/fasilitasi/jenis-lembaga
  AC->>AS: createJenisLembaga(dto)
  AS->>AS: normalizeNama(dto.nama)
  AS->>PR: findFirst(nama insensitive)
  PR->>DB: SELECT jenis_lembaga
  DB-->>PR: existing | null

  alt Nama sudah ada
    AS-->>AC: ConflictException
    AC-->>C: 409 Conflict
  else Nama unik
    AS->>PR: create jenis_lembaga
    PR->>DB: INSERT jenis_lembaga
    DB-->>PR: created
    AS-->>AC: created
    AC-->>C: 201 Created
  end

  Note over C,DB: Update jenis lembaga
  C->>AC: PATCH /api/v1/admin/fasilitasi/jenis-lembaga/:id
  AC->>AS: updateJenisLembaga(id,dto)
  AS->>PR: findUnique jenis_lembaga
  AS->>PR: findFirst duplicate name

  alt Tidak ditemukan
    AS-->>AC: NotFoundException
    AC-->>C: 404 Not Found
  else Nama duplikat
    AS-->>AC: ConflictException
    AC-->>C: 409 Conflict
  else Valid
    AS->>PR: transaction(updateMany lembaga_budaya + update jenis_lembaga)
    PR->>DB: UPDATE tables
    DB-->>PR: updated
    AS-->>AC: updated
    AC-->>C: 200 OK
  end

  Note over C,DB: Delete jenis lembaga
  C->>AC: DELETE /api/v1/admin/fasilitasi/jenis-lembaga/:id
  AC->>AS: deleteJenisLembaga(id)
  AS->>PR: count usage in lembaga_budaya

  alt Masih digunakan
    AS-->>AC: BadRequestException
    AC-->>C: 400 Bad Request
  else Aman dihapus
    AS->>PR: delete jenis_lembaga
    PR->>DB: DELETE jenis_lembaga
    DB-->>PR: deleted
    AS-->>AC: deleted
    AC-->>C: 200 OK
  end
```

#### API Specification

| Method | URL                                                        | Keterangan                              |
| ------ | ---------------------------------------------------------- | --------------------------------------- |
| GET    | `/api/v1/admin/fasilitasi`                                 | List jenis fasilitasi terkelola + paket |
| GET    | `/api/v1/admin/fasilitasi/jenis-lembaga`                   | List jenis lembaga                      |
| POST   | `/api/v1/admin/fasilitasi/jenis-lembaga`                   | Buat jenis lembaga                      |
| PATCH  | `/api/v1/admin/fasilitasi/jenis-lembaga/:jenis_lembaga_id` | Ubah jenis lembaga                      |
| DELETE | `/api/v1/admin/fasilitasi/jenis-lembaga/:jenis_lembaga_id` | Hapus jenis lembaga                     |

Auth: `JWT`

Role: `ADMIN | SUPER_ADMIN`

Body contoh create/update jenis lembaga:

```json
{
  "nama": "Komunitas Tari"
}
```

##### Response - Success (200 OK / 201 Created)

| Endpoint                                                          | HTTP Status | Response Ringkas                |
| ----------------------------------------------------------------- | ----------- | ------------------------------- |
| `GET /api/v1/admin/fasilitasi`                                    | 200 OK      | List jenis fasilitasi + paket   |
| `GET /api/v1/admin/fasilitasi/jenis-lembaga`                      | 200 OK      | List jenis lembaga              |
| `POST /api/v1/admin/fasilitasi/jenis-lembaga`                     | 201 Created | Data jenis lembaga baru         |
| `PATCH /api/v1/admin/fasilitasi/jenis-lembaga/:jenis_lembaga_id`  | 200 OK      | Data jenis lembaga ter-update   |
| `DELETE /api/v1/admin/fasilitasi/jenis-lembaga/:jenis_lembaga_id` | 200 OK      | Data jenis lembaga yang dihapus |

Contoh response create (201 Created):

```json
{
  "jenis_lembaga_id": 10,
  "nama": "Komunitas Tari"
}
```

| HTTP Code | Message                                                  | Description                          |
| --------- | -------------------------------------------------------- | ------------------------------------ |
| 400       | Jenis lembaga tidak dapat dihapus karena masih digunakan | Data masih dipakai di lembaga_budaya |
| 404       | Jenis lembaga tidak ditemukan                            | ID jenis lembaga tidak ada           |
| 409       | Jenis lembaga sudah ada                                  | Nama jenis lembaga duplikat          |
| 401/403   | Unauthorized/Forbidden                                   | Token invalid atau role tidak sesuai |

### Kelola Paket Fasilitasi

#### Overview

Submodul ini mengelola paket (kuota, nilai bantuan, catatan) untuk jenis fasilitasi terkelola.

#### Tujuan

- Menetapkan paket bantuan per jenis fasilitasi.
- Menjaga konsistensi kuota dan data paket.
- Mencegah penghapusan paket yang masih dipakai pengajuan.

#### Sequence Diagram

```mermaid
sequenceDiagram
  participant C as Admin Client
  participant AC as AdminFasilitasiController
  participant AS as AdminFasilitasiService
  participant PR as PrismaService
  participant DB as Database

  Note over C,DB: Create paket
  C->>AC: POST /api/v1/admin/fasilitasi/:jenis_id/paket
  AC->>AS: createPaket(jenisId,dto)
  AS->>AS: assertManagedJenisId(jenisId)
  AS->>PR: findUnique jenis_fasilitasi
  PR->>DB: SELECT jenis
  DB-->>PR: jenis | null

  alt Jenis tidak valid/tidak ada
    AS-->>AC: NotFoundException
    AC-->>C: 404 Not Found
  else Valid
    AS->>PR: create paket_fasilitasi
    PR->>DB: INSERT paket
    DB-->>PR: paket
    AC-->>C: 201 Created
  end

  Note over C,DB: Update paket
  C->>AC: PATCH /api/v1/admin/fasilitasi/paket/:paket_id
  AC->>AS: updatePaket(paketId,dto)
  AS->>PR: findUnique paket
  alt Paket tidak ditemukan
    AS-->>AC: NotFoundException
    AC-->>C: 404 Not Found
  else Ditemukan
    AS->>PR: update paket
    PR->>DB: UPDATE paket
    DB-->>PR: paket
    AC-->>C: 200 OK
  end

  Note over C,DB: Delete paket
  C->>AC: DELETE /api/v1/admin/fasilitasi/paket/:paket_id
  AC->>AS: deletePaket(paketId)
  AS->>PR: findUnique paket + count pengajuan
  alt Paket tidak ditemukan
    AS-->>AC: NotFoundException
    AC-->>C: 404 Not Found
  else Masih dipakai pengajuan
    AS-->>AC: BadRequestException
    AC-->>C: 400 Bad Request
  else Aman dihapus
    AS->>PR: delete paket
    PR->>DB: DELETE paket
    DB-->>PR: deleted
    AC-->>C: 200 OK
  end
```

#### API Specification

| Method | URL                                        | Keterangan           |
| ------ | ------------------------------------------ | -------------------- |
| GET    | `/api/v1/admin/fasilitasi/:jenis_id/kuota` | List paket per jenis |
| POST   | `/api/v1/admin/fasilitasi/:jenis_id/paket` | Buat paket           |
| PATCH  | `/api/v1/admin/fasilitasi/paket/:paket_id` | Ubah paket           |
| DELETE | `/api/v1/admin/fasilitasi/paket/:paket_id` | Hapus paket          |
| POST   | `/api/v1/admin/fasilitasi/:jenis_id/kuota` | Alias create paket   |
| PATCH  | `/api/v1/admin/fasilitasi/kuota/:paket_id` | Alias update paket   |
| DELETE | `/api/v1/admin/fasilitasi/kuota/:paket_id` | Alias delete paket   |

Auth: `JWT`

Role: `ADMIN | SUPER_ADMIN`

Body contoh create paket:

```json
{
  "nama_paket": "Paket A",
  "kuota": 20,
  "nilai_bantuan": "15000000",
  "catatan": "Prioritas wilayah tertentu"
}
```

##### Response - Success (200 OK / 201 Created)

| Endpoint                                          | HTTP Status | Response Ringkas          |
| ------------------------------------------------- | ----------- | ------------------------- |
| `GET /api/v1/admin/fasilitasi/:jenis_id/kuota`    | 200 OK      | List paket per jenis      |
| `POST /api/v1/admin/fasilitasi/:jenis_id/paket`   | 201 Created | Data paket baru           |
| `PATCH /api/v1/admin/fasilitasi/paket/:paket_id`  | 200 OK      | Data paket ter-update     |
| `DELETE /api/v1/admin/fasilitasi/paket/:paket_id` | 200 OK      | Pesan sukses delete paket |

Contoh response delete (200 OK):

```json
{
  "message": "Paket fasilitasi berhasil dihapus",
  "paket_id": "<paket_id>"
}
```

| HTTP Code | Message                                          | Description                          |
| --------- | ------------------------------------------------ | ------------------------------------ |
| 400       | Paket tidak dapat dihapus karena masih digunakan | Paket memiliki relasi pengajuan      |
| 404       | Paket tidak ditemukan                            | paket_id tidak ada                   |
| 404       | Jenis fasilitasi tidak ditemukan                 | jenis_id tidak terkelola/tidak ada   |
| 401/403   | Unauthorized/Forbidden                           | Token invalid atau role tidak sesuai |

### Upload Template

#### Overview

Submodul ini mengunggah template proposal/laporan per jenis fasilitasi terkelola dan otomatis mengganti file template lama jika ada.

#### Tujuan

- Menyediakan template dokumen standar untuk user.
- Menjaga file template terbaru per jenis fasilitasi.
- Memastikan validasi file (JPG/PNG/PDF, maksimal 10MB).

#### Sequence Diagram

```mermaid
sequenceDiagram
  participant C as Admin Client
  participant AC as AdminFasilitasiController
  participant AS as AdminFasilitasiService
  participant US as UploadService
  participant PR as PrismaService
  participant DB as Database

  C->>AC: POST /api/v1/admin/fasilitasi/:jenis_id/template/proposal|laporan
  Note over C,AC: multipart/form-data (file)

  AC->>AS: uploadTemplate(jenisId, type, file)
  AS->>AS: assertManagedJenisId(jenisId)
  AS->>PR: findUnique jenis_fasilitasi
  PR->>DB: SELECT jenis
  DB-->>PR: jenis | null

  alt Jenis tidak ditemukan
    AS-->>AC: NotFoundException
    AC-->>C: 404 Not Found
  else Valid
    AS->>US: buildFilePath(destination, filename)
    alt Template lama ada
      AS->>US: deleteFile(oldPath)
    end
    AS->>PR: update jenis_fasilitasi.template_field
    PR->>DB: UPDATE jenis_fasilitasi
    DB-->>PR: updated
    AS-->>AC: updated
    AC-->>C: 200 OK
  end
```

#### API Specification

| Method | URL                                                    | Keterangan               |
| ------ | ------------------------------------------------------ | ------------------------ |
| POST   | `/api/v1/admin/fasilitasi/:jenis_id/template/proposal` | Upload template proposal |
| POST   | `/api/v1/admin/fasilitasi/:jenis_id/template/laporan`  | Upload template laporan  |

Auth: `JWT`

Role: `ADMIN | SUPER_ADMIN`

Content-Type: `multipart/form-data`

Field upload:

| Field  | Type | Wajib | Keterangan            |
| ------ | ---- | ----- | --------------------- |
| `file` | File | Ya    | JPG/PNG/PDF, max 10MB |

##### Response - Success (200 OK / 201 Created)

| Endpoint                                                    | HTTP Status | Response Ringkas                                              |
| ----------------------------------------------------------- | ----------- | ------------------------------------------------------------- |
| `POST /api/v1/admin/fasilitasi/:jenis_id/template/proposal` | 200 OK      | Data jenis fasilitasi dengan `template_proposal_file` terbaru |
| `POST /api/v1/admin/fasilitasi/:jenis_id/template/laporan`  | 200 OK      | Data jenis fasilitasi dengan `template_laporan_file` terbaru  |

Contoh response upload template (200 OK):

```json
{
  "jenis_fasilitasi_id": 1,
  "nama": "Pentas",
  "template_proposal_file": "uploads/template/proposal-123.pdf",
  "template_laporan_file": "uploads/template/laporan-123.pdf"
}
```

| HTTP Code | Message                                          | Description                          |
| --------- | ------------------------------------------------ | ------------------------------------ |
| 400       | Hanya file PDF, JPG, atau PNG yang diperbolehkan | MIME type tidak valid                |
| 400       | File too large                                   | Ukuran file melebihi 10MB            |
| 404       | Jenis fasilitasi tidak ditemukan                 | jenis_id tidak terkelola/tidak ada   |
| 401/403   | Unauthorized/Forbidden                           | Token invalid atau role tidak sesuai |

---

## Lembaga Module

### Daftar Lembaga Budaya

#### Overview

Submodul ini mendaftarkan data lembaga budaya milik user yang login. Satu user hanya boleh memiliki satu lembaga.

#### Tujuan

- Menyimpan profil lembaga budaya milik user.
- Menjaga constraint 1 user = 1 lembaga.
- Menyediakan data dasar lembaga untuk proses pengajuan.

#### Sequence Diagram

```mermaid
sequenceDiagram
  participant C as Client
  participant LC as LembagaController
  participant LS as LembagaService
  participant PR as PrismaService
  participant DB as Database

  C->>LC: POST /api/v1/lembaga
  Note over C,LC: CreateLembagaDto + JWT

  LC->>LS: create(userId, dto)
  LS->>PR: findUnique lembaga_budaya by user_id
  PR->>DB: SELECT lembaga by user
  DB-->>PR: existing | null

  alt Sudah terdaftar
    LS-->>LC: ConflictException
    LC-->>C: 409 Conflict
  else Belum terdaftar
    LS->>PR: create lembaga_budaya
    PR->>DB: INSERT lembaga
    DB-->>PR: created + sertifikat_nik
    LS-->>LC: created
    LC-->>C: 201 Created
  end
```

#### API Specification

Method: `POST`

URL: `/api/v1/lembaga`

Auth: `JWT`

Body:

```json
{
  "nama_lembaga": "Sanggar Tribhuwana",
  "jenis_kesenian": "Sanggar",
  "alamat": "Jl. Malioboro No. 1, Yogyakarta",
  "no_hp": "08123456789",
  "email": "sanggar@email.com"
}
```

##### Response - Success (201 Created)

```json
{
  "lembaga_id": "uuid",
  "user_id": "uuid",
  "nama_lembaga": "Sanggar Tribhuwana",
  "jenis_kesenian": "Sanggar",
  "alamat": "Jl. Malioboro No. 1, Yogyakarta",
  "no_hp": "08123456789",
  "email": "sanggar@email.com",
  "sertifikat_nik": null
}
```

| HTTP Code | Message                                           | Description               |
| --------- | ------------------------------------------------- | ------------------------- |
| 409       | Anda sudah memiliki lembaga budaya yang terdaftar | User sudah punya lembaga  |
| 400       | Format email tidak valid                          | Gagal validasi DTO        |
| 401       | Unauthorized                                      | JWT tidak valid/tidak ada |

### Update Lembaga

#### Overview

Submodul ini memperbarui data lembaga milik user yang login.

#### Tujuan

- Memungkinkan user memperbarui profil lembaga.
- Menjaga update hanya untuk lembaga milik user login.

#### Sequence Diagram

```mermaid
sequenceDiagram
  participant C as Client
  participant LC as LembagaController
  participant LS as LembagaService
  participant PR as PrismaService
  participant DB as Database

  C->>LC: PATCH /api/v1/lembaga/me
  Note over C,LC: UpdateLembagaDto + JWT

  LC->>LS: update(userId, dto)
  LS->>LS: findByUser(userId)
  LS->>PR: findUnique lembaga by user_id
  PR->>DB: SELECT lembaga
  DB-->>PR: lembaga | null

  alt Lembaga tidak ditemukan
    LS-->>LC: NotFoundException
    LC-->>C: 404 Not Found
  else Ditemukan
    LS->>PR: update lembaga_budaya
    PR->>DB: UPDATE lembaga
    DB-->>PR: updated + sertifikat_nik
    LS-->>LC: updated
    LC-->>C: 200 OK
  end
```

#### API Specification

Method: `PATCH`

URL: `/api/v1/lembaga/me`

Auth: `JWT`

Body (semua opsional):

```json
{
  "nama_lembaga": "Sanggar Tribhuwana Update",
  "jenis_kesenian": "Komunitas seni",
  "alamat": "Jl. Kaliurang No. 10",
  "no_hp": "08123456780",
  "email": "sanggar-baru@email.com"
}
```

##### Response - Success (200 OK)

```json
{
  "lembaga_id": "uuid",
  "user_id": "uuid",
  "nama_lembaga": "Sanggar Tribhuwana Update",
  "jenis_kesenian": "Komunitas seni",
  "alamat": "Jl. Kaliurang No. 10",
  "no_hp": "08123456780",
  "email": "sanggar-baru@email.com",
  "sertifikat_nik": {
    "sertifikat_id": "uuid",
    "status_verifikasi": "PENDING"
  }
}
```

| HTTP Code | Message                        | Description               |
| --------- | ------------------------------ | ------------------------- |
| 404       | Lembaga budaya tidak ditemukan | User belum punya lembaga  |
| 400       | Format field tidak valid       | Gagal validasi DTO        |
| 401       | Unauthorized                   | JWT tidak valid/tidak ada |

### Upload Sertifikat NIK

#### Overview

Submodul ini mengunggah atau memperbarui sertifikat NIK lembaga milik user, termasuk validasi tanggal sertifikat.

#### Tujuan

- Menyimpan dokumen legal lembaga untuk verifikasi.
- Mengelola update dokumen dengan mekanisme upsert.
- Menetapkan status awal verifikasi sebagai `PENDING`.

#### Sequence Diagram

```mermaid
sequenceDiagram
  participant C as Client
  participant LC as LembagaController
  participant LS as LembagaService
  participant US as UploadService
  participant PR as PrismaService
  participant DB as Database

  C->>LC: POST /api/v1/lembaga/me/sertifikat-nik
  Note over C,LC: multipart/form-data(file + UploadSertifikatDto)

  LC->>LS: uploadSertifikatNik(userId,file,dto)

  alt File kosong
    LS-->>LC: BadRequestException
    LC-->>C: 400 Bad Request
  end

  LS->>LS: findByUser(userId)
  LS->>US: buildFilePath()
  LS->>LS: validate tanggal_terbit dan tanggal_berlaku_sampai

  alt Tanggal invalid / urutan salah
    LS-->>LC: BadRequestException
    LC-->>C: 400 Bad Request
  else Valid
    alt Ada file lama
      LS->>US: deleteFile(oldPath)
    end
    LS->>PR: upsert sertifikat_nik
    PR->>DB: INSERT/UPDATE sertifikat_nik
    DB-->>PR: sertifikat_nik(status_verifikasi=PENDING)
    LS-->>LC: sertifikat
    LC-->>C: 200 OK
  end
```

#### API Specification

Method: `POST`

URL: `/api/v1/lembaga/me/sertifikat-nik`

Auth: `JWT`

Content-Type: `multipart/form-data`

Body form-data:

| Field                    | Type   | Wajib | Keterangan              |
| ------------------------ | ------ | ----- | ----------------------- |
| `file`                   | File   | Ya    | JPG/PNG/PDF, max 10MB   |
| `nomor_nik`              | String | Ya    | Nomor sertifikat        |
| `tanggal_terbit`         | String | Ya    | Format tanggal          |
| `tanggal_berlaku_sampai` | String | Ya    | Harus >= tanggal_terbit |

##### Response - Success (200 OK)

```json
{
  "sertifikat_id": "uuid",
  "lembaga_id": "uuid",
  "nomor_nik": "NIK.2024.00001",
  "file_path": "uploads/sertifikat/file-123.pdf",
  "tanggal_terbit": "2024-01-01T00:00:00.000Z",
  "tanggal_berlaku_sampai": "2027-01-01T00:00:00.000Z",
  "status_verifikasi": "PENDING",
  "catatan_admin": null
}
```

| HTTP Code | Message                                                 | Description               |
| --------- | ------------------------------------------------------- | ------------------------- |
| 400       | File sertifikat NIK wajib diunggah                      | File tidak dikirim        |
| 400       | Format tanggal sertifikat tidak valid                   | Parsing tanggal gagal     |
| 400       | Tanggal berlaku sertifikat harus setelah tanggal terbit | Urutan tanggal salah      |
| 404       | Lembaga budaya tidak ditemukan                          | User belum punya lembaga  |
| 401       | Unauthorized                                            | JWT tidak valid/tidak ada |

---

## Admin Account Module

### Kelola Akun Admin

#### Overview

Submodul ini mengelola lifecycle akun admin oleh `SUPER_ADMIN`: list, summary, detail, create, update, delete.

#### Tujuan

- Menyediakan manajemen akun admin terpusat.
- Menjaga keunikan email dan validasi password.
- Mengembalikan response admin tanpa `password_hash`.

#### Sequence Diagram

```mermaid
sequenceDiagram
  participant C as Super Admin Client
  participant AC as AdminAccountController
  participant AS as AdminAccountService
  participant PR as PrismaService
  participant DB as Database

  Note over C,DB: Create admin
  C->>AC: POST /api/v1/admin/pengaturan-akun/admins
  Note over C,AC: CreateAdminAccountDto

  AC->>AS: createAdmin(dto)
  AS->>AS: validate password == confirm_password
  AS->>PR: findUnique(email)
  PR->>DB: SELECT users by email
  DB-->>PR: existing | null

  alt Email sudah ada
    AS-->>AC: ConflictException
    AC-->>C: 409 Conflict
  else Valid
    AS->>AS: bcrypt.hash(password)
    AS->>PR: create users(role=ADMIN,provider=LOCAL)
    PR->>DB: INSERT users
    DB-->>PR: created
    AS-->>AC: admin response
    AC-->>C: 201 Created
  end

  Note over C,DB: Update admin
  C->>AC: PATCH /api/v1/admin/pengaturan-akun/admins/:user_id
  AC->>AS: updateAdmin(userId,dto)
  AS->>PR: find admin by id + role

  alt Admin tidak ditemukan
    AS-->>AC: NotFoundException
    AC-->>C: 404 Not Found
  else Ditemukan
    AS->>AS: validate email uniqueness and optional password pair
    AS->>PR: update users
    PR->>DB: UPDATE users
    DB-->>PR: updated
    AC-->>C: 200 OK
  end

  Note over C,DB: Delete admin
  C->>AC: DELETE /api/v1/admin/pengaturan-akun/admins/:user_id
  AC->>AS: deleteAdmin(userId)
  AS->>PR: find admin or throw
  AS->>PR: delete users
  PR->>DB: DELETE users
  DB-->>PR: deleted
  AC-->>C: 200 OK
```

#### API Specification

| Method | URL                                             | Keterangan                |
| ------ | ----------------------------------------------- | ------------------------- |
| GET    | `/api/v1/admin/pengaturan-akun/admins`          | List akun admin           |
| GET    | `/api/v1/admin/pengaturan-akun/admins/summary`  | Ringkasan statistik admin |
| GET    | `/api/v1/admin/pengaturan-akun/admins/:user_id` | Detail akun admin         |
| POST   | `/api/v1/admin/pengaturan-akun/admins`          | Buat akun admin           |
| PATCH  | `/api/v1/admin/pengaturan-akun/admins/:user_id` | Update akun admin         |
| DELETE | `/api/v1/admin/pengaturan-akun/admins/:user_id` | Hapus akun admin          |

Auth: `JWT`

Role: `SUPER_ADMIN`

Body contoh create admin:

```json
{
  "first_name": "Admin",
  "last_name": "Satu",
  "address": "Jl. Malioboro No. 10",
  "email": "admin1@example.com",
  "no_telp": "081234567890",
  "password": "Password123!",
  "confirm_password": "Password123!"
}
```

Body contoh update admin (semua opsional):

```json
{
  "first_name": "Admin Baru",
  "email": "admin-baru@example.com",
  "password": "PasswordBaru123!",
  "confirm_password": "PasswordBaru123!"
}
```

##### Response - Success (200 OK / 201 Created)

| Endpoint                                               | HTTP Status | Response Ringkas          |
| ------------------------------------------------------ | ----------- | ------------------------- |
| `GET /api/v1/admin/pengaturan-akun/admins`             | 200 OK      | List akun admin           |
| `GET /api/v1/admin/pengaturan-akun/admins/summary`     | 200 OK      | Statistik + admin terbaru |
| `GET /api/v1/admin/pengaturan-akun/admins/:user_id`    | 200 OK      | Detail akun admin         |
| `POST /api/v1/admin/pengaturan-akun/admins`            | 201 Created | Data admin baru           |
| `PATCH /api/v1/admin/pengaturan-akun/admins/:user_id`  | 200 OK      | Data admin ter-update     |
| `DELETE /api/v1/admin/pengaturan-akun/admins/:user_id` | 200 OK      | Pesan sukses delete admin |

Contoh response create admin (201 Created):

```json
{
  "user_id": "uuid",
  "first_name": "Admin",
  "last_name": "Satu",
  "full_name": "Admin Satu",
  "email": "admin1@example.com",
  "no_telp": "081234567890",
  "address": "Jl. Malioboro No. 10",
  "role": "ADMIN",
  "provider": "LOCAL",
  "created_at": "2026-04-16T10:30:00.000Z"
}
```

| HTTP Code | Message                                              | Description                                  |
| --------- | ---------------------------------------------------- | -------------------------------------------- |
| 400       | Password dan konfirmasi password tidak cocok         | Validasi create/update password gagal        |
| 400       | Password dan konfirmasi password wajib diisi bersama | Salah satu field password kosong saat update |
| 404       | Akun admin tidak ditemukan                           | `user_id` admin tidak ada                    |
| 409       | Email sudah terdaftar                                | Email duplikat                               |
| 401/403   | Unauthorized/Forbidden                               | Token invalid atau bukan SUPER_ADMIN         |

### Reset Password Admin

#### Overview

Submodul ini mereset password akun admin ke default dari environment variable `ADMIN_DEFAULT_PASSWORD`.

#### Tujuan

- Memberi mekanisme recovery akun admin oleh `SUPER_ADMIN`.
- Menstandarkan password hasil reset dari konfigurasi sistem.

#### Sequence Diagram

```mermaid
sequenceDiagram
  participant C as Super Admin Client
  participant AC as AdminAccountController
  participant AS as AdminAccountService
  participant CF as ConfigService
  participant PR as PrismaService
  participant DB as Database

  C->>AC: PATCH /api/v1/admin/pengaturan-akun/admins/:user_id/reset-password
  AC->>AS: resetAdminPassword(userId)
  AS->>PR: find admin by id + role
  PR->>DB: SELECT admin
  DB-->>PR: admin | null

  alt Admin tidak ditemukan
    AS-->>AC: NotFoundException
    AC-->>C: 404 Not Found
  else Ditemukan
    AS->>CF: get(ADMIN_DEFAULT_PASSWORD)
    alt ENV belum diset
      AS-->>AC: BadRequestException
      AC-->>C: 400 Bad Request
    else ENV tersedia
      AS->>AS: bcrypt.hash(default password)
      AS->>PR: update users.password_hash, provider=LOCAL
      PR->>DB: UPDATE users
      DB-->>PR: updated
      AS-->>AC: {message: Password admin berhasil direset}
      AC-->>C: 200 OK
    end
  end
```

#### API Specification

Method: `PATCH`

URL: `/api/v1/admin/pengaturan-akun/admins/:user_id/reset-password`

Auth: `JWT`

Role: `SUPER_ADMIN`

Request body: tidak wajib.

##### Response - Success (200 OK)

```json
{
  "message": "Password admin berhasil direset"
}
```

| HTTP Code | Message                                        | Description                          |
| --------- | ---------------------------------------------- | ------------------------------------ |
| 400       | Konfigurasi ADMIN_DEFAULT_PASSWORD belum diset | ENV default password tidak tersedia  |
| 404       | Akun admin tidak ditemukan                     | `user_id` admin tidak ada            |
| 401/403   | Unauthorized/Forbidden                         | Token invalid atau bukan SUPER_ADMIN |
