# Development 4 - Notifikasi (In-App Notification)

Dokumen ini memuat implementasi sequence diagram dan API specification untuk notifikasi internal lintas modul, serta API notifikasi yang diakses user/login account.

## Notifikasi Internal Service

### Kirim Notifikasi ke User

#### Overview

Method internal untuk mengirim notifikasi ke satu user tertentu. Dipanggil oleh modul seperti Pengajuan, Admin Pengajuan, atau proses bisnis lain.

#### Tujuan

- Menyimpan notifikasi in-app untuk user target.
- Menstandarkan format notifikasi (`judul`, `pesan`, `jenis`).

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant Caller as Calling Module
    participant NS as NotifikasiService
    participant PR as PrismaService
    participant DB as Database

    Caller->>NS: kirim(user_id, judul, pesan, jenis?)
    NS->>PR: notifikasi.create(...)
    PR->>DB: INSERT notifikasi
    DB-->>PR: created row
    PR-->>NS: notifikasi
    NS-->>Caller: notifikasi

    alt DB error
        NS-->>Caller: InternalServerErrorException
    end
```

#### API Specification (Internal Contract)

| Item            | Value                                                    |
| --------------- | -------------------------------------------------------- |
| Method          | `NotifikasiService.kirim(user_id, judul, pesan, jenis?)` |
| Akses           | Internal service method (bukan endpoint HTTP publik)     |
| Default `jenis` | `INFO`                                                   |

Parameter:

| Parameter | Type          | Wajib | Keterangan                               |
| --------- | ------------- | ----- | ---------------------------------------- |
| `user_id` | String (UUID) | Ya    | Target penerima                          |
| `judul`   | String        | Ya    | Judul notifikasi                         |
| `pesan`   | String        | Ya    | Isi pesan                                |
| `jenis`   | String        | Tidak | `INFO` / `SUCCESS` / `WARNING` / `ERROR` |

##### Response - Success (Object Return)

```json
{
  "id": "uuid",
  "user_id": "uuid-user",
  "judul": "Pengajuan berhasil dikirim",
  "pesan": "Pengajuan Anda sedang dalam proses pemeriksaan.",
  "jenis": "INFO",
  "dibaca": false,
  "tanggal_dibaca": null,
  "created_at": "2026-04-16T10:15:00.000Z"
}
```

| Error Type                       | Message                   | Description              |
| -------------------------------- | ------------------------- | ------------------------ |
| 500 InternalServerErrorException | Gagal mengirim notifikasi | Gagal insert ke database |

### Kirim Notifikasi ke Admin dan Super Admin

#### Overview

Method internal broadcast notifikasi ke seluruh akun dengan role `ADMIN` dan `SUPER_ADMIN`.

#### Tujuan

- Memastikan admin menerima event penting (pengajuan baru, revisi, update status).
- Mendukung notifikasi massal berbasis role.

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant Caller as Calling Module
    participant NS as NotifikasiService
    participant PR as PrismaService
    participant DB as Database

    Caller->>NS: kirimKeAdminDanSuperAdmin(judul, pesan, jenis?)
    NS->>PR: users.findMany(role IN [ADMIN, SUPER_ADMIN])
    PR->>DB: SELECT users by role
    DB-->>PR: adminUsers[]

    alt adminUsers kosong
        NS-->>Caller: void
    else ada admin users
        NS->>PR: notifikasi.createMany(data[], skipDuplicates=true)
        PR->>DB: BULK INSERT notifikasi
        DB-->>PR: count
        NS-->>Caller: void
    end
```

#### API Specification (Internal Contract)

| Item            | Value                                                               |
| --------------- | ------------------------------------------------------------------- |
| Method          | `NotifikasiService.kirimKeAdminDanSuperAdmin(judul, pesan, jenis?)` |
| Akses           | Internal service method (bukan endpoint HTTP publik)                |
| Default `jenis` | `INFO`                                                              |

Parameter:

| Parameter | Type   | Wajib | Keterangan                               |
| --------- | ------ | ----- | ---------------------------------------- |
| `judul`   | String | Ya    | Judul notifikasi                         |
| `pesan`   | String | Ya    | Isi pesan                                |
| `jenis`   | String | Tidak | `INFO` / `SUCCESS` / `WARNING` / `ERROR` |

##### Response - Success (Void Return)

Method tidak mengembalikan payload khusus (`void`) dan dianggap sukses jika tidak melempar exception.

| Error Type                       | Message                            | Description                       |
| -------------------------------- | ---------------------------------- | --------------------------------- |
| 500 InternalServerErrorException | Gagal mengirim notifikasi ke admin | Gagal query admin atau createMany |

---

## Notifikasi API (User)

Semua endpoint berikut berada di prefix `/api/v1/notifikasi` dan dilindungi `AuthGuard('jwt')`.

### Ambil Daftar Notifikasi

#### Overview

Mengambil seluruh notifikasi milik user, terurut terbaru ke lama.

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant C as Client
    participant NC as NotifikasiController
    participant NS as NotifikasiService
    participant PR as PrismaService
    participant DB as Database

    C->>NC: GET /api/v1/notifikasi
    NC->>NS: getNotifikasi(userId)
    NS->>PR: notifikasi.findMany(where user_id, order by created_at desc)
    PR->>DB: SELECT notifikasi
    DB-->>PR: notifikasi[]

    alt data kosong
        NS-->>NC: { message, data: [] }
    else data ada
        NS-->>NC: { total, data }
    end

    NC-->>C: 200 OK
```

#### API Specification

| Method | URL                  | Auth |
| ------ | -------------------- | ---- |
| GET    | `/api/v1/notifikasi` | JWT  |

##### Response - Success (200 OK)

Contoh response saat data ada:

```json
{
  "total": 2,
  "data": [
    {
      "id": "uuid-1",
      "judul": "Pengajuan disetujui",
      "pesan": "Pengajuan Anda lolos tahap pemeriksaan.",
      "jenis": "SUCCESS",
      "dibaca": false,
      "created_at": "2026-04-16T09:00:00.000Z"
    }
  ]
}
```

Contoh response saat data kosong:

```json
{
  "message": "Tidak ada notifikasi.",
  "data": []
}
```

| HTTP Code | Message      | Description               |
| --------- | ------------ | ------------------------- |
| 401       | Unauthorized | Token tidak valid/expired |

### Ambil Jumlah Belum Dibaca

#### Overview

Menghitung jumlah notifikasi user yang belum dibaca (`dibaca = false`).

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant C as Client
    participant NC as NotifikasiController
    participant NS as NotifikasiService
    participant PR as PrismaService
    participant DB as Database

    C->>NC: GET /api/v1/notifikasi/unread
    NC->>NS: getUnreadCount(userId)
    NS->>PR: notifikasi.count(where user_id, dibaca=false)
    PR->>DB: SELECT COUNT(*)
    DB-->>PR: count
    NS-->>NC: { unreadCount: count }
    NC-->>C: 200 OK
```

#### API Specification

| Method | URL                         | Auth |
| ------ | --------------------------- | ---- |
| GET    | `/api/v1/notifikasi/unread` | JWT  |

##### Response - Success (200 OK)

```json
{
  "unreadCount": 3
}
```

| HTTP Code | Message      | Description               |
| --------- | ------------ | ------------------------- |
| 401       | Unauthorized | Token tidak valid/expired |

### Tandai Satu Notifikasi Dibaca

#### Overview

Menandai satu notifikasi user sebagai sudah dibaca berdasarkan `id`.

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant C as Client
    participant NC as NotifikasiController
    participant NS as NotifikasiService
    participant PR as PrismaService
    participant DB as Database

    C->>NC: PATCH /api/v1/notifikasi/:id/read
    NC->>NS: bacaNotifikasi(id, userId)
    NS->>PR: notifikasi.findFirst(where id, user_id)
    PR->>DB: SELECT notifikasi
    DB-->>PR: notifikasi | null

    alt notifikasi tidak ditemukan
        NS-->>NC: NotFoundException
        NC-->>C: 404 Not Found
    else sudah dibaca
        NS-->>NC: { message: "Notifikasi sudah dibaca sebelumnya.", data }
        NC-->>C: 200 OK
    else belum dibaca
        NS->>PR: notifikasi.update(dibaca=true, tanggal_dibaca=now)
        PR->>DB: UPDATE notifikasi
        DB-->>PR: updated
        NS-->>NC: { message: "Notifikasi berhasil ditandai sebagai dibaca.", data: updated }
        NC-->>C: 200 OK
    end
```

#### API Specification

| Method | URL                           | Auth |
| ------ | ----------------------------- | ---- |
| PATCH  | `/api/v1/notifikasi/:id/read` | JWT  |

Path param:

| Param | Type          | Wajib | Keterangan    |
| ----- | ------------- | ----- | ------------- |
| `id`  | String (UUID) | Ya    | ID notifikasi |

##### Response - Success (200 OK)

Contoh response saat belum dibaca:

```json
{
  "message": "Notifikasi berhasil ditandai sebagai dibaca.",
  "data": {
    "id": "uuid-notif",
    "dibaca": true,
    "tanggal_dibaca": "2026-04-16T10:40:00.000Z"
  }
}
```

Contoh response saat sudah dibaca:

```json
{
  "message": "Notifikasi sudah dibaca sebelumnya.",
  "data": {
    "id": "uuid-notif",
    "dibaca": true
  }
}
```

| HTTP Code | Message                     | Description                        |
| --------- | --------------------------- | ---------------------------------- |
| 404       | Notifikasi tidak ditemukan. | ID tidak ada atau bukan milik user |
| 401       | Unauthorized                | Token tidak valid/expired          |

### Tandai Semua Notifikasi Dibaca

#### Overview

Menandai semua notifikasi belum dibaca milik user menjadi dibaca.

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant C as Client
    participant NC as NotifikasiController
    participant NS as NotifikasiService
    participant PR as PrismaService
    participant DB as Database

    C->>NC: PATCH /api/v1/notifikasi/read-all
    NC->>NS: bacaSemuaNotifikasi(userId)
    NS->>PR: notifikasi.updateMany(where user_id, dibaca=false)
    PR->>DB: UPDATE many notifikasi
    DB-->>PR: { count }
    NS-->>NC: { message, jumlah: count }
    NC-->>C: 200 OK
```

#### API Specification

| Method | URL                           | Auth |
| ------ | ----------------------------- | ---- |
| PATCH  | `/api/v1/notifikasi/read-all` | JWT  |

##### Response - Success (200 OK)

```json
{
  "message": "Semua notifikasi telah ditandai sebagai dibaca.",
  "jumlah": 5
}
```

| HTTP Code | Message      | Description               |
| --------- | ------------ | ------------------------- |
| 401       | Unauthorized | Token tidak valid/expired |

---

## Integrasi Dengan Modul Lain

Notifikasi service dipakai oleh modul lain untuk event-event utama.

| Sumber Event     | Method Notifikasi           | Contoh Trigger                                 |
| ---------------- | --------------------------- | ---------------------------------------------- |
| Pengajuan User   | `kirimKeAdminDanSuperAdmin` | Submit pengajuan pentas/hibah                  |
| Revisi Pengajuan | `kirimKeAdminDanSuperAdmin` | User kirim revisi                              |
| Laporan Kegiatan | `kirimKeAdminDanSuperAdmin` | User upload laporan                            |
| Admin Pengajuan  | `kirim`                     | Keputusan pemeriksaan/survey/laporan/pencairan |

Catatan:

- Semua endpoint notifikasi saat ini hanya membutuhkan autentikasi JWT.
- Tidak ada role guard tambahan di controller notifikasi.
