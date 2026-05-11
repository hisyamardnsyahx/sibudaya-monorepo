# Development 3 - Pengajuan (Pendaftaran, Pelaporan, Pencairan Dana)

Dokumen ini memuat implementasi sequence diagram dan API specification untuk modul Pengajuan sisi User dan Admin.

## Pengajuan Module (User)

### Submit Pengajuan Pentas

#### Overview

User mengajukan fasilitasi pentas dengan melampirkan file proposal dan data kegiatan.

#### Tujuan

- Menyimpan pengajuan pentas baru dengan status awal `DALAM_PROSES`.
- Mengaitkan pengajuan ke data lembaga milik user.
- Mengirim notifikasi ke admin dan super admin.

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant C as Client
    participant PC as PengajuanController
    participant PS as PengajuanService
    participant SS as PengajuanSubmissionService
    participant PR as PrismaService
    participant NS as NotifikasiService
    participant DB as Database

    C->>PC: POST /api/v1/pengajuan/pentas
    Note over C,PC: multipart/form-data (proposal_file + CreatePengajuanPentasDto)

    PC->>PS: submitPentas(userId, dto, proposalFile)
    PS->>SS: submitPentas(userId, dto, proposalFile)

    alt proposal_file kosong
        SS-->>PC: BadRequestException
        PC-->>C: 400 Bad Request
    end

    SS->>PR: findUnique lembaga_budaya by user_id
    PR->>DB: SELECT lembaga
    DB-->>PR: lembaga | null

    alt Lembaga belum terdaftar
        SS-->>PC: BadRequestException
        PC-->>C: 400 Bad Request
    else Lembaga ditemukan
        SS->>PR: create pengajuan (jenis_fasilitasi_id=1)
        PR->>DB: INSERT pengajuan
        DB-->>PR: pengajuan
        SS->>NS: kirimKeAdminDanSuperAdmin(...)
        SS-->>PC: pengajuan
        PC-->>C: 201 Created
    end
```

#### API Specification

| Method | URL                        | Auth | Role | Content-Type        |
| ------ | -------------------------- | ---- | ---- | ------------------- |
| POST   | `/api/v1/pengajuan/pentas` | JWT  | USER | multipart/form-data |

Body form-data:

| Field                    | Type        | Wajib | Keterangan                          |
| ------------------------ | ----------- | ----- | ----------------------------------- |
| `proposal_file`          | File        | Ya    | JPG/PNG/PDF, max 10MB               |
| `jenis_kegiatan`         | String      | Ya    | `Pembinaan Sanggar` / `Pentas Seni` |
| `judul_kegiatan`         | String      | Ya    | Judul kegiatan pentas               |
| `tujuan_kegiatan`        | String      | Ya    | Tujuan kegiatan                     |
| `lokasi_kegiatan`        | String      | Ya    | Lokasi pelaksanaan                  |
| `tanggal_mulai`          | Date string | Ya    | Format ISO date                     |
| `tanggal_selesai`        | Date string | Ya    | Format ISO date                     |
| `total_pengajuan_dana`   | Number      | Ya    | Minimal 0                           |
| `nomor_rekening`         | String      | Ya    | Nomor rekening                      |
| `nama_pemegang_rekening` | String      | Ya    | Nama pemilik rekening               |
| `nama_bank`              | String      | Ya    | Nama bank                           |
| `alamat_lembaga`         | String      | Ya    | Alamat lembaga                      |

##### Response - Success (201 Created)

```json
{
  "pengajuan_id": "uuid",
  "jenis_fasilitasi_id": 1,
  "status": "DALAM_PROSES",
  "status_pemeriksaan": "DALAM_PROSES",
  "proposal_file": "uploads/proposal/proposal-123.pdf",
  "judul_kegiatan": "Pentas Seni Tribhuwana 2026"
}
```

| HTTP Code | Message                                   | Description                        |
| --------- | ----------------------------------------- | ---------------------------------- |
| 400       | File proposal wajib diunggah              | File tidak dikirim                 |
| 400       | Anda belum mendaftarkan lembaga budaya... | User belum punya data lembaga      |
| 400       | Format field tidak valid                  | Gagal validasi DTO                 |
| 401/403   | Unauthorized/Forbidden                    | Token invalid atau role bukan USER |

### Submit Pengajuan Hibah

#### Overview

User mengajukan fasilitasi hibah sarana dengan file proposal dan data penerima/pengiriman.

#### Tujuan

- Menyimpan pengajuan hibah baru dengan status awal `DALAM_PROSES`.
- Menyediakan data alamat pengiriman sarana.
- Mengirim notifikasi ke admin dan super admin.

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant C as Client
    participant PC as PengajuanController
    participant PS as PengajuanService
    participant SS as PengajuanSubmissionService
    participant PR as PrismaService
    participant NS as NotifikasiService
    participant DB as Database

    C->>PC: POST /api/v1/pengajuan/hibah
    Note over C,PC: multipart/form-data (proposal_file + CreatePengajuanHibahDto)

    PC->>PS: submitHibah(userId, dto, proposalFile)
    PS->>SS: submitHibah(userId, dto, proposalFile)

    alt proposal_file kosong
        SS-->>PC: BadRequestException
        PC-->>C: 400 Bad Request
    end

    SS->>PR: findUnique lembaga_budaya by user_id
    PR->>DB: SELECT lembaga
    DB-->>PR: lembaga | null

    alt Lembaga belum terdaftar
        SS-->>PC: BadRequestException
        PC-->>C: 400 Bad Request
    else Lembaga ditemukan
        SS->>PR: create pengajuan (jenis_fasilitasi_id=2)
        PR->>DB: INSERT pengajuan
        DB-->>PR: pengajuan
        SS->>NS: kirimKeAdminDanSuperAdmin(...)
        SS-->>PC: pengajuan
        PC-->>C: 201 Created
    end
```

#### API Specification

| Method | URL                       | Auth | Role | Content-Type        |
| ------ | ------------------------- | ---- | ---- | ------------------- |
| POST   | `/api/v1/pengajuan/hibah` | JWT  | USER | multipart/form-data |

Body form-data (field utama):

| Field               | Type   | Wajib | Keterangan            |
| ------------------- | ------ | ----- | --------------------- |
| `proposal_file`     | File   | Ya    | JPG/PNG/PDF, max 10MB |
| `jenis_kegiatan`    | String | Ya    | Jenis sarana hibah    |
| `nama_penerima`     | String | Ya    | Nama penerima         |
| `email_penerima`    | Email  | Ya    | Email penerima        |
| `no_hp_penerima`    | String | Ya    | Nomor HP penerima     |
| `alamat_pengiriman` | String | Ya    | Alamat kirim          |
| `provinsi`          | String | Ya    | Provinsi              |
| `kabupaten_kota`    | String | Ya    | Kabupaten/Kota        |
| `kecamatan`         | String | Ya    | Kecamatan             |
| `kelurahan_desa`    | String | Ya    | Kelurahan/Desa        |
| `kode_pos`          | String | Ya    | Kode pos              |
| `catatan`           | String | Tidak | Catatan tambahan      |

##### Response - Success (201 Created)

```json
{
  "pengajuan_id": "uuid",
  "jenis_fasilitasi_id": 2,
  "status": "DALAM_PROSES",
  "status_pemeriksaan": "DALAM_PROSES",
  "proposal_file": "uploads/proposal/proposal-456.pdf",
  "nama_penerima": "Wayan Sujana"
}
```

| HTTP Code | Message                                   | Description                        |
| --------- | ----------------------------------------- | ---------------------------------- |
| 400       | File proposal wajib diunggah              | File tidak dikirim                 |
| 400       | Anda belum mendaftarkan lembaga budaya... | User belum punya data lembaga      |
| 400       | Format field tidak valid                  | Gagal validasi DTO                 |
| 401/403   | Unauthorized/Forbidden                    | Token invalid atau role bukan USER |

### Upload Laporan Kegiatan

#### Overview

User mengunggah laporan kegiatan pada pengajuan miliknya. Upload ini akan membuat/upsert data laporan dengan status `DALAM_PROSES`.

#### Tujuan

- Menyediakan bukti pelaksanaan kegiatan.
- Membuka tahap review laporan oleh admin.

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant C as Client
    participant PC as PengajuanController
    participant PS as PengajuanService
    participant LS as PengajuanLaporanService
    participant QS as PengajuanQueryService
    participant PR as PrismaService
    participant NS as NotifikasiService
    participant DB as Database

    C->>PC: POST /api/v1/pengajuan/:id/laporan
    Note over C,PC: multipart/form-data (file_laporan)

    PC->>PS: uploadLaporan(id, userId, file)
    PS->>LS: uploadLaporan(id, userId, file)

    alt file_laporan kosong
        LS-->>PC: BadRequestException
        PC-->>C: 400 Bad Request
    end

    LS->>QS: getOwnedPengajuanOrThrow(id, userId)
    QS->>PR: findUnique pengajuan + lembaga
    PR->>DB: SELECT pengajuan
    DB-->>PR: pengajuan | null

    alt Pengajuan tidak ditemukan / bukan pemilik
        QS-->>PC: NotFoundException/ForbiddenException
        PC-->>C: 404/403
    else Valid
        LS->>PR: upsert laporan_kegiatan(status=DALAM_PROSES)
        PR->>DB: INSERT/UPDATE laporan
        DB-->>PR: laporan
        LS->>NS: kirimKeAdminDanSuperAdmin(...)
        LS-->>PC: laporan
        PC-->>C: 200 OK
    end
```

#### API Specification

| Method | URL                             | Auth | Role | Content-Type        |
| ------ | ------------------------------- | ---- | ---- | ------------------- |
| POST   | `/api/v1/pengajuan/:id/laporan` | JWT  | USER | multipart/form-data |

Body form-data:

| Field          | Type | Wajib | Keterangan         |
| -------------- | ---- | ----- | ------------------ |
| `file_laporan` | File | Ya    | PDF only, max 10MB |

##### Response - Success (200 OK)

```json
{
  "laporan_id": "uuid",
  "pengajuan_id": "uuid",
  "file_laporan": "uploads/laporan/laporan-123.pdf",
  "status": "DALAM_PROSES",
  "catatan_admin": null
}
```

| HTTP Code | Message                                   | Description              |
| --------- | ----------------------------------------- | ------------------------ |
| 400       | File laporan wajib diunggah               | File tidak dikirim       |
| 403       | Anda tidak berhak mengakses pengajuan ini | Bukan pemilik pengajuan  |
| 404       | Pengajuan tidak ditemukan                 | `pengajuan_id` tidak ada |
| 401       | Unauthorized                              | Token tidak valid        |

### Revisi Pengajuan

#### Overview

User dapat merevisi pengajuan yang ditolak pemeriksaan, baik untuk jenis Pentas maupun Hibah. User juga bisa membatalkan pengajuan yang ditolak.

#### Tujuan

- Mengizinkan perbaikan data setelah penolakan pemeriksaan.
- Mereset status agar bisa direview ulang admin.
- Menyediakan opsi pembatalan oleh user.

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant C as Client
    participant PC as PengajuanController
    participant PS as PengajuanService
    participant RS as PengajuanRevisionService
    participant QS as PengajuanQueryService
    participant PR as PrismaService
    participant NS as NotifikasiService
    participant DB as Database

    C->>PC: PATCH /api/v1/pengajuan/:id/revisi/pentas|hibah
    Note over C,PC: DTO revisi + optional proposal_file

    PC->>PS: revisi*(id, userId, dto, file)
    PS->>RS: revisi*(id, userId, dto, file)
    RS->>QS: getOwnedPengajuanOrThrow(id, userId)

    alt Pengajuan bukan milik user / tidak ditemukan
        RS-->>PC: ForbiddenException/NotFoundException
        PC-->>C: 403/404
    else Pengajuan valid
        alt jenis tidak sesuai endpoint revisi
            RS-->>PC: BadRequestException
            PC-->>C: 400
        else status_pemeriksaan bukan DITOLAK
            RS-->>PC: BadRequestException
            PC-->>C: 400
        else valid untuk revisi
            RS->>PR: update pengajuan (status & status_pemeriksaan = DALAM_PROSES)
            PR->>DB: UPDATE pengajuan
            DB-->>PR: updated
            RS->>NS: kirimKeAdminDanSuperAdmin(...)
            RS-->>PC: updated
            PC-->>C: 200 OK
        end
    end
```

#### API Specification

| Method | URL                                   | Auth | Role | Content-Type        |
| ------ | ------------------------------------- | ---- | ---- | ------------------- |
| PATCH  | `/api/v1/pengajuan/:id/revisi/pentas` | JWT  | USER | multipart/form-data |
| PATCH  | `/api/v1/pengajuan/:id/revisi/hibah`  | JWT  | USER | multipart/form-data |
| PATCH  | `/api/v1/pengajuan/:id/batal`         | JWT  | USER | application/json    |

Body revisi: mengikuti DTO update pentas/hibah, `proposal_file` opsional.

Body batal:

```json
{
  "alasan": "Memilih membatalkan pengajuan saat ini"
}
```

##### Response - Success (200 OK)

```json
{
  "pengajuan_id": "uuid",
  "status": "DALAM_PROSES",
  "status_pemeriksaan": "DALAM_PROSES",
  "catatan_pemeriksaan": null,
  "paket_id": null
}
```

Contoh response batal (200 OK):

```json
{
  "pengajuan_id": "uuid",
  "status": "DITOLAK",
  "catatan_pemeriksaan": "Dibatalkan oleh pemohon"
}
```

| HTTP Code | Message                                   | Description                                  |
| --------- | ----------------------------------------- | -------------------------------------------- |
| 400       | Pengajuan ini bukan jenis Pentas/Hibah    | Endpoint revisi tidak sesuai jenis pengajuan |
| 400       | Pengajuan belum dapat direvisi            | Status pemeriksaan belum memenuhi syarat     |
| 403       | Anda tidak berhak mengakses pengajuan ini | Bukan pemilik pengajuan                      |
| 404       | Pengajuan tidak ditemukan                 | `pengajuan_id` tidak ada                     |

---

## Pengajuan Module (Admin)

### Review Pemeriksaan

#### Overview

Admin melakukan keputusan awal pemeriksaan pengajuan: menyetujui atau menolak.

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant AC as AdminPengajuanController
    participant AS as AdminPengajuanService
    participant PR as PrismaService
    participant DB as Database

    Note over C,DB: Setujui pemeriksaan
    C->>AC: PATCH /api/v1/admin/pengajuan/:id/setujui
    AC->>AS: setujuiPemeriksaan(id, dto)
    AS->>PR: find pengajuan detail
    PR->>DB: SELECT pengajuan
    DB-->>PR: pengajuan

    alt Pemeriksaan sudah diproses
        AS-->>C: 400 Bad Request
    else Pentas tanpa paket_id
        AS-->>C: 400 Bad Request
    else Valid
        AS->>PR: update status_pemeriksaan=DISETUJUI
        PR->>DB: UPDATE pengajuan
        DB-->>PR: updated
        AC-->>C: 200 OK
    end

    Note over C,DB: Tolak pemeriksaan
    C->>AC: PATCH /api/v1/admin/pengajuan/:id/tolak
    AC->>AS: tolakPemeriksaan(id, dto, surat_penolakan?)
    AS->>PR: update status_pemeriksaan=DITOLAK
    PR->>DB: UPDATE pengajuan
    DB-->>PR: updated
    AC-->>C: 200 OK
```

#### API Specification

| Method | URL                                   | Auth | Role              | Content-Type        |
| ------ | ------------------------------------- | ---- | ----------------- | ------------------- |
| PATCH  | `/api/v1/admin/pengajuan/:id/setujui` | JWT  | ADMIN/SUPER_ADMIN | application/json    |
| PATCH  | `/api/v1/admin/pengajuan/:id/tolak`   | JWT  | ADMIN/SUPER_ADMIN | multipart/form-data |

Body setujui:

```json
{
  "paket_id": "uuid-opsional-wajib-untuk-pentas",
  "catatan": "Lolos pemeriksaan"
}
```

Body tolak:

```json
{
  "catatan_pemeriksaan": "Dokumen belum lengkap"
}
```

##### Response - Success (200 OK)

```json
{
  "pengajuan_id": "uuid",
  "status_pemeriksaan": "DISETUJUI",
  "catatan_pemeriksaan": "Lolos pemeriksaan",
  "paket_id": "uuid"
}
```

| HTTP Code | Message                                   | Description                    |
| --------- | ----------------------------------------- | ------------------------------ |
| 400       | Pemeriksaan sudah diproses sebelumnya     | Sudah pernah disetujui/ditolak |
| 400       | Penetapan paket fasilitasi wajib diisi... | Pentas tanpa `paket_id`        |
| 400       | Alasan penolakan wajib diisi              | Tolak tanpa catatan            |
| 404       | Pengajuan tidak ditemukan                 | `pengajuan_id` tidak ada       |

### Survey Lapangan (Hibah)

#### Overview

Tahap survey hanya berlaku untuk pengajuan hibah setelah pemeriksaan disetujui.

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant AC as AdminPengajuanController
    participant AS as AdminPengajuanService
    participant PR as PrismaService
    participant DB as Database

    C->>AC: POST /api/v1/admin/pengajuan/:id/survey
    AC->>AS: setSurvey(id, dto)
    AS->>PR: upsert survey_lapangan(status=DALAM_PROSES)
    PR->>DB: INSERT/UPDATE survey
    DB-->>PR: survey
    AC-->>C: 201/200

    C->>AC: PATCH /api/v1/admin/pengajuan/:id/survey/selesai
    AC->>AS: selesaikanSurvey(id)
    AS->>PR: update survey status=SELESAI
    AC-->>C: 200

    C->>AC: PATCH /api/v1/admin/pengajuan/:id/survey/tolak
    AC->>AS: tolakSurvey(id, dto)
    AS->>PR: update survey status=DITOLAK + update pengajuan status=DITOLAK
    AC-->>C: 200
```

#### API Specification

| Method | URL                                          | Auth | Role              |
| ------ | -------------------------------------------- | ---- | ----------------- |
| POST   | `/api/v1/admin/pengajuan/:id/survey`         | JWT  | ADMIN/SUPER_ADMIN |
| PATCH  | `/api/v1/admin/pengajuan/:id/survey/selesai` | JWT  | ADMIN/SUPER_ADMIN |
| PATCH  | `/api/v1/admin/pengajuan/:id/survey/tolak`   | JWT  | ADMIN/SUPER_ADMIN |

Body set survey:

```json
{
  "tanggal_survey": "2026-04-15",
  "catatan": "Survey lapangan tahap awal"
}
```

Body tolak survey:

```json
{
  "catatan": "Lokasi tidak memenuhi kriteria"
}
```

##### Response - Success (200 OK / 201 Created)

```json
{
  "pengajuan_id": "uuid",
  "tanggal_survey": "2026-04-15T00:00:00.000Z",
  "status": "DALAM_PROSES",
  "catatan": "Survey lapangan tahap awal"
}
```

Contoh response tolak survey (200 OK):

```json
{
  "message": "Survey lapangan ditolak dan pengajuan dihentikan"
}
```

| HTTP Code | Message                                       | Description                        |
| --------- | --------------------------------------------- | ---------------------------------- |
| 400       | Aksi ini hanya berlaku untuk Fasilitasi Hibah | Endpoint dipakai untuk non-hibah   |
| 400       | Pemeriksaan data belum disetujui...           | Tahap survey belum bisa dijalankan |
| 400       | Survey lapangan sudah ditolak                 | Sudah ditolak sebelumnya           |
| 404       | Pengajuan tidak ditemukan                     | `pengajuan_id` tidak ada           |

### Surat Persetujuan

#### Overview

Admin mengunggah surat persetujuan lalu melakukan konfirmasi surat setelah ditandatangani.

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant AC as AdminPengajuanController
    participant AS as AdminPengajuanService
    participant PR as PrismaService
    participant DB as Database

    C->>AC: POST /api/v1/admin/pengajuan/:id/surat-persetujuan
    AC->>AS: uploadSuratPersetujuan(id, dto, surat_file)
    AS->>PR: upsert surat_persetujuan(status=DALAM_PROSES)
    PR->>DB: INSERT/UPDATE surat
    DB-->>PR: surat
    AC-->>C: 200 OK

    C->>AC: PATCH /api/v1/admin/pengajuan/:id/surat-persetujuan/konfirmasi
    AC->>AS: konfirmasiSuratPersetujuan(id)
    AS->>PR: update surat status=SELESAI
    PR->>DB: UPDATE surat
    DB-->>PR: surat
    AC-->>C: 200 OK
```

#### API Specification

| Method | URL                                                        | Auth | Role              | Content-Type        |
| ------ | ---------------------------------------------------------- | ---- | ----------------- | ------------------- |
| POST   | `/api/v1/admin/pengajuan/:id/surat-persetujuan`            | JWT  | ADMIN/SUPER_ADMIN | multipart/form-data |
| PATCH  | `/api/v1/admin/pengajuan/:id/surat-persetujuan/konfirmasi` | JWT  | ADMIN/SUPER_ADMIN | application/json    |

Body upload surat:

| Field            | Type        | Wajib | Keterangan            |
| ---------------- | ----------- | ----- | --------------------- |
| `surat_file`     | File        | Ya    | JPG/PNG/PDF, max 10MB |
| `tanggal_terbit` | Date string | Ya    | Tanggal terbit surat  |
| `nomor_surat`    | String      | Tidak | Nomor surat           |

##### Response - Success (200 OK)

```json
{
  "pengajuan_id": "uuid",
  "nomor_surat": "SP/2026/001",
  "file_path": "uploads/surat/surat-123.pdf",
  "tanggal_terbit": "2026-04-01T00:00:00.000Z",
  "status": "DALAM_PROSES"
}
```

Contoh response konfirmasi (200 OK):

```json
{
  "pengajuan_id": "uuid",
  "status": "SELESAI",
  "tanggal_konfirmasi": "2026-04-16T10:30:00.000Z"
}
```

| HTTP Code | Message                               | Description                      |
| --------- | ------------------------------------- | -------------------------------- |
| 400       | File surat persetujuan wajib diunggah | File tidak dikirim               |
| 400       | Survey lapangan belum selesai         | Hibah belum menyelesaikan survey |
| 400       | Surat persetujuan belum diunggah      | Konfirmasi tanpa upload surat    |
| 400       | Surat persetujuan sudah dikonfirmasi  | Surat sudah status selesai       |
| 404       | Pengajuan tidak ditemukan             | `pengajuan_id` tidak ada         |

### Review Laporan Kegiatan

#### Overview

Admin menyetujui atau menolak laporan kegiatan yang telah diunggah user.

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant AC as AdminPengajuanController
    participant AS as AdminPengajuanService
    participant PR as PrismaService
    participant DB as Database

    C->>AC: PATCH /api/v1/admin/pengajuan/:id/laporan/setujui
    AC->>AS: setujuiLaporan(id)
    AS->>PR: update laporan status=DISETUJUI

    alt jenis Pentas
        AS->>PR: upsert pencairan_dana(status=DALAM_PROSES)
        AC-->>C: 200 OK {message: Laporan disetujui}
    else jenis Hibah
        AS->>PR: update pengajuan status=SELESAI
        AC-->>C: 200 OK {message: Laporan disetujui}
    end

    C->>AC: PATCH /api/v1/admin/pengajuan/:id/laporan/tolak
    AC->>AS: tolakLaporan(id, dto)
    AS->>PR: update laporan status=DITOLAK
    AC-->>C: 200 OK {message: Laporan ditolak}
```

#### API Specification

| Method | URL                                           | Auth | Role              |
| ------ | --------------------------------------------- | ---- | ----------------- |
| PATCH  | `/api/v1/admin/pengajuan/:id/laporan/setujui` | JWT  | ADMIN/SUPER_ADMIN |
| PATCH  | `/api/v1/admin/pengajuan/:id/laporan/tolak`   | JWT  | ADMIN/SUPER_ADMIN |

Body tolak laporan:

```json
{
  "catatan_admin": "Laporan belum sesuai template"
}
```

##### Response - Success (200 OK)

```json
{
  "message": "Laporan disetujui"
}
```

Contoh response tolak (200 OK):

```json
{
  "message": "Laporan ditolak"
}
```

| HTTP Code | Message                                   | Description                       |
| --------- | ----------------------------------------- | --------------------------------- |
| 400       | Pemohon belum mengunggah laporan kegiatan | Laporan belum ada                 |
| 400       | Laporan sudah diproses sebelumnya         | Status laporan bukan DALAM_PROSES |
| 404       | Pengajuan tidak ditemukan                 | `pengajuan_id` tidak ada          |

### Pencairan Dana (Pentas)

#### Overview

Tahap ini khusus pengajuan pentas: upload bukti transfer lalu konfirmasi pencairan selesai.

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant AC as AdminPengajuanController
    participant AS as AdminPengajuanService
    participant PR as PrismaService
    participant DB as Database

    C->>AC: POST /api/v1/admin/pengajuan/:id/pencairan
    AC->>AS: uploadBuktiPencairan(id, dto, bukti_transfer)
    AS->>PR: update pencairan_dana(status=DALAM_PROSES)
    PR->>DB: UPDATE pencairan
    DB-->>PR: pencairan
    AC-->>C: 200 OK

    C->>AC: PATCH /api/v1/admin/pengajuan/:id/pencairan/selesai
    AC->>AS: selesaikanPencairan(id)
    AS->>PR: transaction(update pencairan=SELESAI, pengajuan=SELESAI)
    PR->>DB: UPDATE pencairan + pengajuan
    DB-->>PR: updated
    AC-->>C: 200 OK {message: Pencairan dana selesai}
```

#### API Specification

| Method | URL                                             | Auth | Role              | Content-Type        |
| ------ | ----------------------------------------------- | ---- | ----------------- | ------------------- |
| POST   | `/api/v1/admin/pengajuan/:id/pencairan`         | JWT  | ADMIN/SUPER_ADMIN | multipart/form-data |
| PATCH  | `/api/v1/admin/pengajuan/:id/pencairan/selesai` | JWT  | ADMIN/SUPER_ADMIN | application/json    |

Body upload pencairan:

| Field               | Type        | Wajib | Keterangan            |
| ------------------- | ----------- | ----- | --------------------- |
| `bukti_transfer`    | File        | Ya    | JPG/PNG/PDF, max 10MB |
| `total_dana`        | Number      | Ya    | Nilai pencairan       |
| `tanggal_pencairan` | Date string | Ya    | Tanggal pencairan     |
| `catatan`           | String      | Tidak | Catatan admin         |

##### Response - Success (200 OK)

```json
{
  "pengajuan_id": "uuid",
  "bukti_transfer": "uploads/pencairan/transfer-123.pdf",
  "total_dana": 30000000,
  "tanggal_pencairan": "2026-05-01T00:00:00.000Z",
  "status": "DALAM_PROSES"
}
```

Contoh response selesai (200 OK):

```json
{
  "message": "Pencairan dana selesai"
}
```

| HTTP Code | Message                                        | Description                  |
| --------- | ---------------------------------------------- | ---------------------------- |
| 400       | File bukti transfer wajib diunggah             | File tidak dikirim           |
| 400       | Aksi ini hanya berlaku untuk Fasilitasi Pentas | Pengajuan bukan pentas       |
| 400       | Tahap pencairan dana belum dibuka...           | Laporan belum disetujui      |
| 400       | Bukti transfer sudah diunggah                  | Upload ulang tidak diizinkan |
| 404       | Pengajuan tidak ditemukan                      | `pengajuan_id` tidak ada     |

### Pengiriman Sarana (Hibah)

#### Overview

Tahap ini khusus pengajuan hibah: upload bukti pengiriman sarana setelah surat persetujuan dikonfirmasi.

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant C as Admin Client
    participant AC as AdminPengajuanController
    participant AS as AdminPengajuanService
    participant PR as PrismaService
    participant DB as Database

    C->>AC: POST /api/v1/admin/pengajuan/:id/pengiriman
    AC->>AS: uploadBuktiPengiriman(id, dto, bukti_pengiriman)
    AS->>PR: upsert pengiriman_sarana(status=SELESAI)
    AS->>PR: update pengajuan status=SELESAI
    PR->>DB: INSERT/UPDATE pengiriman + UPDATE pengajuan
    DB-->>PR: updated
    AC-->>C: 200 OK
```

#### API Specification

| Method | URL                                      | Auth | Role              | Content-Type        |
| ------ | ---------------------------------------- | ---- | ----------------- | ------------------- |
| POST   | `/api/v1/admin/pengajuan/:id/pengiriman` | JWT  | ADMIN/SUPER_ADMIN | multipart/form-data |

Body upload pengiriman:

| Field                | Type        | Wajib | Keterangan            |
| -------------------- | ----------- | ----- | --------------------- |
| `bukti_pengiriman`   | File        | Ya    | JPG/PNG/PDF, max 10MB |
| `tanggal_pengiriman` | Date string | Ya    | Tanggal kirim         |
| `catatan`            | String      | Tidak | Catatan pengiriman    |

##### Response - Success (200 OK)

```json
{
  "pengajuan_id": "uuid",
  "tanggal_pengiriman": "2026-05-10T00:00:00.000Z",
  "bukti_pengiriman": "uploads/pengiriman/kirim-123.pdf",
  "status": "SELESAI"
}
```

| HTTP Code | Message                                       | Description              |
| --------- | --------------------------------------------- | ------------------------ |
| 400       | File bukti pengiriman wajib diunggah          | File tidak dikirim       |
| 400       | Aksi ini hanya berlaku untuk Fasilitasi Hibah | Pengajuan bukan hibah    |
| 400       | Surat persetujuan belum dikonfirmasi...       | Tahap belum terbuka      |
| 404       | Pengajuan tidak ditemukan                     | `pengajuan_id` tidak ada |

---

## Endpoint Pendukung Admin Pengajuan

Endpoint pendukung untuk dashboard, list, detail, dan update timeline status fleksibel.

#### API Specification

| Method | URL                                           | Keterangan                              |
| ------ | --------------------------------------------- | --------------------------------------- |
| GET    | `/api/v1/admin/pengajuan/dashboard`           | Ringkasan statistik beranda admin       |
| GET    | `/api/v1/admin/pengajuan`                     | List semua pengajuan dengan filter      |
| GET    | `/api/v1/admin/pengajuan/:id`                 | Detail lengkap pengajuan                |
| PATCH  | `/api/v1/admin/pengajuan/:id/timeline/status` | Ubah status step timeline secara manual |

Body update timeline status:

```json
{
  "step": "PEMERIKSAAN",
  "status": "COMPLETED",
  "note": "Opsional catatan"
}
```

##### Response - Success (200 OK)

```json
{
  "pengajuan_id": "uuid",
  "status": "DALAM_PROSES",
  "status_pemeriksaan": "DISETUJUI"
}
```

| HTTP Code | Message                      | Description                  |
| --------- | ---------------------------- | ---------------------------- |
| 400       | Step timeline tidak dikenali | Nilai step tidak sesuai enum |
| 400       | Alasan penolakan wajib diisi | Status REJECTED tanpa note   |
| 404       | Pengajuan tidak ditemukan    | `pengajuan_id` tidak ada     |
