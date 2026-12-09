# ERD Documentation - Sibudaya

## 3.6.1. Daftar Tabel

Berikut adalah daftar 19 tabel yang terdapat dalam database Sibudaya:

| No | Nama Tabel | Jumlah Kolom | Keterangan Singkat |
|---|---|---|---|
| 1 | users | 19 | Menyimpan informasi kredensial, peran pengguna (USER, ADMIN, SUPER_ADMIN), dan token verifikasi. |
| 2 | lembaga_budaya | 22 | Menyimpan data profil lembaga budaya yang terdaftar. |
| 3 | kepala_lembaga | 10 | Menyimpan informasi kepala dari masing-masing lembaga budaya. |
| 4 | jenis_lembaga | 3 | Menyimpan data master jenis lembaga budaya. |
| 5 | sertifikat_nik | 8 | Menyimpan informasi sertifikat NIK lembaga budaya beserta status verifikasinya. |
| 6 | jenis_fasilitasi | 7 | Menyimpan data master jenis fasilitasi yang tersedia beserta file template terkait. |
| 7 | paket_fasilitasi | 8 | Menyimpan daftar paket bantuan dari jenis fasilitasi tertentu beserta kuota dan nilainya. |
| 8 | pengajuan | 30 | Menyimpan data transaksi pengajuan bantuan fasilitasi oleh lembaga budaya (baik Pentas maupun Hibah). |
| 9 | surat_persetujuan | 8 | Menyimpan data surat persetujuan dari pengajuan bantuan yang disetujui. |
| 10 | survey_lapangan | 5 | Menyimpan data survey lapangan untuk pengajuan bantuan yang membutuhkan survey. |
| 11 | laporan_kegiatan | 7 | Menyimpan laporan pertanggungjawaban kegiatan setelah dana atau sarana diterima. |
| 12 | pencairan_dana | 7 | Menyimpan bukti transfer dan status pencairan dana bantuan (untuk jenis Pentas). |
| 13 | pengiriman_sarana | 6 | Menyimpan bukti pengiriman dan status pengiriman sarana bantuan (untuk jenis Hibah). |
| 14 | notifikasi | 6 | Menyimpan data notifikasi untuk setiap pengguna. |
| 15 | reg_provinsi | 2 | Menyimpan data master wilayah provinsi di Indonesia. |
| 16 | reg_kabupaten | 3 | Menyimpan data master wilayah kabupaten/kota di Indonesia. |
| 17 | reg_kecamatan | 3 | Menyimpan data master wilayah kecamatan di Indonesia. |
| 18 | reg_kelurahan | 3 | Menyimpan data master wilayah kelurahan/desa di Indonesia. |
| 19 | web_visits | 7 | Menyimpan catatan statistik kunjungan website untuk keperluan analisis. |

## 3.6.2. Detail Tabel

### 3.6.2.1. users

Tabel ini digunakan untuk mengelola data otentikasi dan informasi profil umum pengguna.

| Nama Kolom | Tipe Data | Keterangan | Nullable |
|---|---|---|---|
| user_id | UUID | Primary Key untuk identitas unik pengguna | No |
| email | VARCHAR(255) | Email pengguna yang unik untuk login | No |
| password_hash | VARCHAR(255) | Hash kata sandi pengguna | Yes |
| role | VARCHAR(20) | Peran pengguna (misal: USER, ADMIN, SUPER_ADMIN) | No |
| login_type | VARCHAR(20) | Metode login (default: EMAIL) | No |
| nik_lembaga | VARCHAR(100) | NIK lembaga yang diasosiasikan secara unik dengan user | Yes |
| created_at | TIMESTAMP | Waktu pembuatan akun | No |
| first_name | VARCHAR(100) | Nama depan pengguna | Yes |
| last_name | VARCHAR(100) | Nama belakang pengguna | Yes |
| no_telp | VARCHAR(20) | Nomor telepon pengguna | Yes |
| address | TEXT | Alamat lengkap pengguna | Yes |
| is_email_verified | BOOLEAN | Status verifikasi email pengguna | No |
| avatar_file | VARCHAR(255) | Nama file foto profil pengguna | Yes |
| email_verification_token | VARCHAR(500) | Token untuk verifikasi email | Yes |
| email_verification_expires | TIMESTAMP | Waktu kedaluwarsa token verifikasi email | Yes |
| password_reset_token_hash | VARCHAR(64) | Hash token untuk reset password | Yes |
| password_reset_expires | TIMESTAMP | Waktu kedaluwarsa token reset password | Yes |
| last_verification_sent_at | TIMESTAMP | Waktu terakhir email verifikasi dikirim | Yes |
| verification_send_count | INTEGER | Jumlah pengiriman email verifikasi | No |

### 3.6.2.2. lembaga_budaya

Tabel ini berisi informasi profil rinci mengenai lembaga budaya.

| Nama Kolom | Tipe Data | Keterangan | Nullable |
|---|---|---|---|
| lembaga_id | UUID | Primary Key untuk identitas unik lembaga | No |
| user_id | UUID | Foreign Key yang merujuk ke tabel users | No |
| nik_lembaga | VARCHAR(100) | NIK lembaga budaya yang unik | No |
| nama_lembaga | VARCHAR(255) | Nama resmi lembaga budaya | No |
| jenis_kesenian | VARCHAR(50) | Jenis kesenian yang dijalankan | No |
| alamat | TEXT | Alamat lengkap kantor lembaga | No |
| provinsi | VARCHAR(100) | Nama provinsi lokasi lembaga | Yes |
| kabupaten_kota | VARCHAR(100) | Nama kabupaten atau kota lokasi lembaga | Yes |
| kecamatan | VARCHAR(100) | Nama kecamatan lokasi lembaga | Yes |
| kelurahan_desa | VARCHAR(100) | Nama kelurahan atau desa lokasi lembaga | Yes |
| kode_pos | VARCHAR(10) | Kode pos lokasi lembaga | Yes |
| no_hp | VARCHAR(20) | Nomor HP lembaga yang aktif | No |
| email | VARCHAR(255) | Email korespondensi lembaga | No |
| nomor_rekening | VARCHAR(100) | Nomor rekening bank lembaga | Yes |
| nama_bank | VARCHAR(100) | Nama bank dari nomor rekening | Yes |
| nama_pemegang_rekening | VARCHAR(255) | Nama pemilik rekening bank | Yes |
| masa_berlaku_sampai | DATE | Tanggal kedaluwarsa masa berlaku lembaga | Yes |
| sertifikat_file | VARCHAR(255) | File sertifikat pendukung lembaga | Yes |
| status_verifikasi | VARCHAR(20) | Status verifikasi akun lembaga | No |
| catatan_verifikasi | TEXT | Catatan dari verifikator | Yes |
| created_at | TIMESTAMP | Waktu data dibuat | No |
| updated_at | TIMESTAMP | Waktu data diperbarui | No |

### 3.6.2.3. kepala_lembaga

Tabel ini menyimpan data pribadi kepala pengurus lembaga budaya.

| Nama Kolom | Tipe Data | Keterangan | Nullable |
|---|---|---|---|
| kepala_id | UUID | Primary Key untuk identitas unik kepala lembaga | No |
| lembaga_id | UUID | Foreign Key yang merujuk ke tabel lembaga_budaya | No |
| nik_ktp | VARCHAR(16) | NIK KTP kepala lembaga | No |
| nama_depan | VARCHAR(100) | Nama depan kepala lembaga | No |
| nama_belakang | VARCHAR(100) | Nama belakang kepala lembaga | No |
| file_ktp | VARCHAR(255) | File scan KTP kepala lembaga | No |
| status_verifikasi | VARCHAR(20) | Status verifikasi data kepala lembaga | No |
| catatan_verifikasi | TEXT | Catatan verifikasi berkas KTP kepala lembaga | Yes |
| created_at | TIMESTAMP | Waktu data dibuat | No |
| updated_at | TIMESTAMP | Waktu data diperbarui | No |

### 3.6.2.4. jenis_lembaga

Tabel master jenis lembaga budaya.

| Nama Kolom | Tipe Data | Keterangan | Nullable |
|---|---|---|---|
| jenis_lembaga_id | SERIAL | Primary Key auto increment jenis lembaga | No |
| nama | VARCHAR(100) | Nama jenis lembaga | No |
| created_at | TIMESTAMP | Waktu pembuatan data | No |

### 3.6.2.5. sertifikat_nik

Tabel ini menyimpan rincian sertifikat NIK lembaga budaya beserta status verifikasinya.

| Nama Kolom | Tipe Data | Keterangan | Nullable |
|---|---|---|---|
| nik_id | UUID | Primary Key untuk sertifikat NIK | No |
| lembaga_id | UUID | Foreign Key yang merujuk ke tabel lembaga_budaya | No |
| nomor_nik | VARCHAR(100) | Nomor sertifikat NIK | No |
| file_path | VARCHAR(255) | Lokasi file sertifikat NIK | No |
| tanggal_terbit | DATE | Tanggal penerbitan sertifikat | No |
| tanggal_berlaku_sampai | DATE | Batas akhir masa berlaku sertifikat | No |
| status_verifikasi | VARCHAR(20) | Status verifikasi sertifikat | No |
| catatan_admin | TEXT | Catatan pemeriksaan dari admin | Yes |

### 3.6.2.6. jenis_fasilitasi

Tabel master jenis fasilitasi/bantuan (Pentas atau Hibah).

| Nama Kolom | Tipe Data | Keterangan | Nullable |
|---|---|---|---|
| jenis_fasilitasi_id | INTEGER | Primary Key jenis fasilitasi | No |
| nama | VARCHAR(50) | Nama jenis fasilitasi | No |
| deskripsi | TEXT | Deskripsi singkat mengenai bantuan | Yes |
| status | VARCHAR(20) | Status keaktifan (ACTIVE atau INACTIVE) | No |
| template_proposal_file | VARCHAR(255) | Link download file template proposal | Yes |
| template_laporan_file | VARCHAR(255) | Link download file template laporan | Yes |
| panduan_file | VARCHAR(255) | Link download file panduan fasilitasi | Yes |

### 3.6.2.7. paket_fasilitasi

Tabel ini mendefinisikan paket bantuan detail dari jenis fasilitasi tertentu.

| Nama Kolom | Tipe Data | Keterangan | Nullable |
|---|---|---|---|
| paket_id | UUID | Primary Key paket fasilitasi | No |
| jenis_fasilitasi_id | INTEGER | Foreign Key merujuk ke tabel jenis_fasilitasi | No |
| nama_paket | VARCHAR(100) | Nama paket bantuan | No |
| kuota | INTEGER | Batas kuota paket bantuan | No |
| nilai_bantuan | DECIMAL(18, 2) | Nominal bantuan dana yang disediakan | Yes |
| catatan | TEXT | Keterangan tambahan mengenai paket | Yes |
| frekuensi_pengajuan | FrekuensiPengajuan | Batas pengajuan (SEKALI_SETAHUN, BERKALI_KALI) | No |
| deleted_at | TIMESTAMP | Menyimpan waktu penghapusan logis (soft-delete) | Yes |

### 3.6.2.8. pengajuan

Tabel transaksi utama yang menyimpan seluruh berkas dan status pengajuan bantuan.

| Nama Kolom | Tipe Data | Keterangan | Nullable |
|---|---|---|---|
| pengajuan_id | UUID | Primary Key unik data pengajuan | No |
| lembaga_id | UUID | Foreign Key merujuk ke tabel lembaga_budaya | No |
| jenis_fasilitasi_id | INTEGER | Foreign Key merujuk ke tabel jenis_fasilitasi | No |
| paket_id | UUID | Foreign Key merujuk ke tabel paket_fasilitasi | Yes |
| jenis_kegiatan | VARCHAR(100) | Jenis kegiatan yang diajukan | Yes |
| email_pic | VARCHAR(255) | Email penanggung jawab kegiatan | Yes |
| no_hp_pic | VARCHAR(20) | Nomor HP penanggung jawab kegiatan | Yes |
| judul_kegiatan | VARCHAR(255) | Judul dari kegiatan yang diselenggarakan | Yes |
| tujuan_kegiatan | TEXT | Deskripsi tujuan diadakannya kegiatan | Yes |
| lokasi_kegiatan | VARCHAR(255) | Lokasi pelaksanaan kegiatan | Yes |
| tanggal_mulai | DATE | Tanggal dimulainya kegiatan | Yes |
| tanggal_selesai | DATE | Tanggal selesainya kegiatan | Yes |
| total_pengajuan_dana | DECIMAL(18, 2) | Total anggaran dana yang diajukan | Yes |
| nomor_rekening | VARCHAR(100) | Nomor rekening penerima pencairan | Yes |
| nama_pemegang_rekening | VARCHAR(255) | Nama pemegang rekening pencairan | Yes |
| nama_bank | VARCHAR(100) | Nama bank dari rekening pencairan | Yes |
| nama_penerima | VARCHAR(255) | Nama penerima sarana (untuk Hibah) | Yes |
| alamat_pengiriman | TEXT | Alamat tujuan pengiriman sarana | Yes |
| provinsi | VARCHAR(100) | Provinsi tujuan pengiriman sarana | Yes |
| kabupaten_kota | VARCHAR(100) | Kabupaten/Kota tujuan pengiriman sarana | Yes |
| kecamatan | VARCHAR(100) | Kecamatan tujuan pengiriman sarana | Yes |
| kelurahan_desa | VARCHAR(100) | Kelurahan/Desa tujuan pengiriman sarana | Yes |
| kode_pos | VARCHAR(10) | Kode pos tujuan pengiriman sarana | Yes |
| proposal_file | VARCHAR(255) | Path file berkas proposal | No |
| sertifikat_nik_file | VARCHAR(255) | Path file sertifikat NIK pendukung | Yes |
| status | VARCHAR(30) | Status workflow pengajuan | No |
| status_pemeriksaan | VARCHAR(30) | Status pemeriksaan berkas oleh admin | No |
| catatan_pemeriksaan | TEXT | Catatan hasil pemeriksaan berkas | Yes |
| surat_penolakan_file | VARCHAR(255) | Path file surat penolakan jika ditolak | Yes |
| tanggal_pengajuan | TIMESTAMP | Waktu pengajuan dikirim | No |

### 3.6.2.9. surat_persetujuan

Tabel ini menyimpan data surat persetujuan resmi yang diterbitkan admin.

| Nama Kolom | Tipe Data | Keterangan | Nullable |
|---|---|---|---|
| surat_id | UUID | Primary Key dari surat persetujuan | No |
| pengajuan_id | UUID | Foreign Key unik yang merujuk ke tabel pengajuan | No |
| nomor_surat | VARCHAR(100) | Nomor resmi surat keputusan | Yes |
| file_path | VARCHAR(255) | Lokasi penyimpanan dokumen fisik surat | No |
| tanggal_terbit | DATE | Tanggal surat diterbitkan | No |
| status | VARCHAR(30) | Status persetujuan surat | No |
| catatan | TEXT | Catatan dari administrasi | Yes |
| tanggal_konfirmasi | TIMESTAMP | Tanggal konfirmasi penerimaan surat | Yes |

### 3.6.2.10. survey_lapangan

Tabel ini mendata rencana dan hasil survey fisik/lapangan ke alamat lembaga pemohon.

| Nama Kolom | Tipe Data | Keterangan | Nullable |
|---|---|---|---|
| survey_id | UUID | Primary Key kegiatan survey lapangan | No |
| pengajuan_id | UUID | Foreign Key unik merujuk ke tabel pengajuan | No |
| tanggal_survey | DATE | Jadwal pelaksanaan survey | No |
| status | VARCHAR(30) | Status pelaksanaan survey | No |
| catatan | TEXT | Temuan atau hasil evaluasi survey lapangan | Yes |

### 3.6.2.11. laporan_kegiatan

Tabel ini menampung laporan pertanggungjawaban kegiatan dari lembaga budaya.

| Nama Kolom | Tipe Data | Keterangan | Nullable |
|---|---|---|---|
| laporan_id | UUID | Primary Key dari laporan kegiatan | No |
| pengajuan_id | UUID | Foreign Key unik merujuk ke tabel pengajuan | No |
| file_laporan | VARCHAR(255) | Lokasi file dokumen laporan yang diupload | Yes |
| template_file | VARCHAR(255) | Path template laporan yang digunakan | Yes |
| status | VARCHAR(30) | Status penerimaan laporan | No |
| catatan_admin | TEXT | Evaluasi admin terhadap laporan pertanggungjawaban | Yes |
| tanggal_upload | TIMESTAMP | Waktu pengiriman laporan oleh pengguna | No |

### 3.6.2.12. pencairan_dana

Tabel untuk memantau proses transfer dana bantuan (untuk jenis fasilitasi Pentas).

| Nama Kolom | Tipe Data | Keterangan | Nullable |
|---|---|---|---|
| pencairan_id | UUID | Primary Key dari transaksi pencairan dana | No |
| pengajuan_id | UUID | Foreign Key unik merujuk ke tabel pengajuan | No |
| bukti_transfer | VARCHAR(255) | Path file bukti transfer bank | Yes |
| tanggal_pencairan | DATE | Tanggal pengiriman dana | Yes |
| total_dana | DECIMAL(18, 2) | Jumlah dana yang dicairkan | Yes |
| status | VARCHAR(30) | Status transfer dana | No |
| catatan | TEXT | Keterangan tambahan transfer | Yes |

### 3.6.2.13. pengiriman_sarana

Tabel logistik untuk melacak pengiriman bantuan barang (untuk jenis fasilitasi Hibah).

| Nama Kolom | Tipe Data | Keterangan | Nullable |
|---|---|---|---|
| pengiriman_id | UUID | Primary Key dari pengiriman sarana | No |
| pengajuan_id | UUID | Foreign Key unik merujuk ke tabel pengajuan | No |
| tanggal_pengiriman | DATE | Jadwal atau realisasi pengiriman | Yes |
| bukti_pengiriman | VARCHAR(255) | Path foto atau dokumen bukti terima | Yes |
| catatan | TEXT | Catatan logistik atau ekspedisi | Yes |
| status | VARCHAR(30) | Status pengiriman barang | No |

### 3.6.2.14. notifikasi

Tabel penyimpanan data notifikasi ke pengguna dalam aplikasi.

| Nama Kolom | Tipe Data | Keterangan | Nullable |
|---|---|---|---|
| notifikasi_id | UUID | Primary Key notifikasi | No |
| user_id | UUID | Foreign Key penerima notifikasi merujuk ke users | No |
| judul | VARCHAR(255) | Judul ringkas pesan notifikasi | No |
| pesan | TEXT | Isi lengkap pesan | No |
| status_baca | BOOLEAN | Penanda apakah notifikasi sudah dibaca | No |
| created_at | TIMESTAMP | Waktu notifikasi terbuat | No |

### 3.6.2.15. reg_provinsi

Tabel master data provinsi tingkat nasional.

| Nama Kolom | Tipe Data | Keterangan | Nullable |
|---|---|---|---|
| id | VARCHAR(2) | Primary Key kode provinsi (standar BPS) | No |
| name | VARCHAR(255) | Nama provinsi | No |

### 3.6.2.16. reg_kabupaten

Tabel master data kabupaten/kota, terikat ke provinsi.

| Nama Kolom | Tipe Data | Keterangan | Nullable |
|---|---|---|---|
| id | VARCHAR(4) | Primary Key kode kabupaten (standar BPS) | No |
| provinsi_id | VARCHAR(2) | Foreign Key merujuk ke tabel reg_provinsi | No |
| name | VARCHAR(255) | Nama kabupaten atau kota | No |

### 3.6.2.17. reg_kecamatan

Tabel master data kecamatan, terikat ke kabupaten.

| Nama Kolom | Tipe Data | Keterangan | Nullable |
|---|---|---|---|
| id | VARCHAR(7) | Primary Key kode kecamatan (standar BPS) | No |
| kabupaten_id | VARCHAR(4) | Foreign Key merujuk ke tabel reg_kabupaten | No |
| name | VARCHAR(255) | Nama kecamatan | No |

### 3.6.2.18. reg_kelurahan

Tabel master data kelurahan atau desa, terikat ke kecamatan.

| Nama Kolom | Tipe Data | Keterangan | Nullable |
|---|---|---|---|
| id | VARCHAR(10) | Primary Key kode kelurahan (standar BPS) | No |
| kecamatan_id | VARCHAR(7) | Foreign Key merujuk ke tabel reg_kecamatan | No |
| name | VARCHAR(255) | Nama kelurahan atau desa | No |

### 3.6.2.19. web_visits

Tabel catatan kunjungan browser untuk analisis log traffic.

| Nama Kolom | Tipe Data | Keterangan | Nullable |
|---|---|---|---|
| id | SERIAL | Primary Key auto increment kunjungan | No |
| path | VARCHAR(500) | Endpoint/halaman yang dikunjungi | Yes |
| ip_address | VARCHAR(45) | IP Address pengunjung | Yes |
| user_agent | VARCHAR(500) | Informasi browser/perangkat pengunjung | Yes |
| visitor_id | VARCHAR(128) | ID unik pengunjung harian | No |
| visit_date | DATE | Tanggal kunjungan | No |
| visited_at | TIMESTAMP | Waktu persis kunjungan | No |

## 3.6.3. Relasi Antar Tabel

Daftar hubungan relasi antartabel di dalam database Sibudaya:

| Tabel Asal | Tabel Tujuan | Jenis Relasi | Kolom Kunci (Foreign Key) | Keterangan |
|---|---|---|---|---|
| users | lembaga_budaya | One-to-One (1:1) | user_id | Akun pengguna memiliki satu profil lembaga budaya. |
| users | notifikasi | One-to-Many (1:N) | user_id | Satu pengguna dapat menerima banyak notifikasi. |
| lembaga_budaya | kepala_lembaga | One-to-One (1:1) | lembaga_id | Setiap lembaga dipimpin oleh satu kepala lembaga. |
| lembaga_budaya | sertifikat_nik | One-to-One (1:1) | lembaga_id | Setiap lembaga memiliki satu sertifikat NIK terverifikasi. |
| lembaga_budaya | pengajuan | One-to-Many (1:N) | lembaga_id | Lembaga dapat mengajukan permohonan fasilitasi berulang kali. |
| jenis_fasilitasi | paket_fasilitasi | One-to-Many (1:N) | jenis_fasilitasi_id | Setiap jenis fasilitasi memiliki beberapa paket bantuan. |
| jenis_fasilitasi | pengajuan | One-to-Many (1:N) | jenis_fasilitasi_id | Pengajuan merujuk ke jenis fasilitasi yang dipilih. |
| paket_fasilitasi | pengajuan | One-to-Many (1:N) | paket_id | Pengajuan merujuk ke paket fasilitasi pendukung secara opsional. |
| pengajuan | surat_persetujuan | One-to-One (1:1) | pengajuan_id | Pengajuan yang diterima memiliki satu dokumen surat persetujuan. |
| pengajuan | survey_lapangan | One-to-One (1:1) | pengajuan_id | Pengajuan hibah tertentu memerlukan satu agenda survey lapangan. |
| pengajuan | laporan_kegiatan | One-to-One (1:1) | pengajuan_id | Pengajuan memerlukan satu dokumen laporan pertanggungjawaban kegiatan. |
| pengajuan | pencairan_dana | One-to-One (1:1) | pengajuan_id | Pengajuan pentas yang disetujui memiliki satu pencairan dana. |
| pengajuan | pengiriman_sarana | One-to-One (1:1) | pengajuan_id | Pengajuan hibah yang disetujui memiliki satu rekaman log pengiriman barang. |
| reg_provinsi | reg_kabupaten | One-to-Many (1:N) | provinsi_id | Satu provinsi memiliki beberapa kabupaten/kota. |
| reg_kabupaten | reg_kecamatan | One-to-Many (1:N) | kabupaten_id | Satu kabupaten/kota memiliki beberapa kecamatan. |
| reg_kecamatan | reg_kelurahan | One-to-Many (1:N) | kecamatan_id | Satu kecamatan memiliki beberapa kelurahan/desa. |

### Diagram ERD (Mermaid)

```mermaid
erDiagram
    users {
        uuid user_id PK
        varchar email UK
        varchar password_hash
        varchar role
        varchar login_type
        varchar nik_lembaga UK
        timestamp created_at
        varchar first_name
        varchar last_name
        varchar no_telp
        text address
        boolean is_email_verified
        varchar avatar_file
        varchar email_verification_token
        timestamp email_verification_expires
        varchar password_reset_token_hash
        timestamp password_reset_expires
        timestamp last_verification_sent_at
        integer verification_send_count
    }

    lembaga_budaya {
        uuid lembaga_id PK
        uuid user_id FK, UK
        varchar nik_lembaga UK
        varchar nama_lembaga
        varchar jenis_kesenian
        text alamat
        varchar provinsi
        varchar kabupaten_kota
        varchar kecamatan
        varchar kelurahan_desa
        varchar kode_pos
        varchar no_hp
        varchar email
        varchar nomor_rekening
        varchar nama_bank
        varchar nama_pemegang_rekening
        date masa_berlaku_sampai
        varchar sertifikat_file
        varchar status_verifikasi
        text catatan_verifikasi
        timestamp created_at
        timestamp updated_at
    }

    kepala_lembaga {
        uuid kepala_id PK
        uuid lembaga_id FK, UK
        varchar nik_ktp UK
        varchar nama_depan
        varchar nama_belakang
        varchar file_ktp
        varchar status_verifikasi
        text catatan_verifikasi
        timestamp created_at
        timestamp updated_at
    }

    jenis_lembaga {
        serial jenis_lembaga_id PK
        varchar nama UK
        timestamp created_at
    }

    sertifikat_nik {
        uuid nik_id PK
        uuid lembaga_id FK, UK
        varchar nomor_nik
        varchar file_path
        date tanggal_terbit
        date tanggal_berlaku_sampai
        varchar status_verifikasi
        text catatan_admin
    }

    jenis_fasilitasi {
        integer jenis_fasilitasi_id PK
        varchar nama UK
        text deskripsi
        varchar status
        varchar template_proposal_file
        varchar template_laporan_file
        varchar panduan_file
    }

    paket_fasilitasi {
        uuid paket_id PK
        integer jenis_fasilitasi_id FK
        varchar nama_paket
        integer kuota
        decimal nilai_bantuan
        text catatan
        FrekuensiPengajuan frekuensi_pengajuan
        timestamp deleted_at
    }

    pengajuan {
        uuid pengajuan_id PK
        uuid lembaga_id FK
        integer jenis_fasilitasi_id FK
        uuid paket_id FK
        varchar jenis_kegiatan
        varchar email_pic
        varchar no_hp_pic
        varchar judul_kegiatan
        text tujuan_kegiatan
        varchar lokasi_kegiatan
        date tanggal_mulai
        date tanggal_selesai
        decimal total_pengajuan_dana
        varchar nomor_rekening
        varchar nama_pemegang_rekening
        varchar nama_bank
        varchar nama_penerima
        text alamat_pengiriman
        varchar provinsi
        varchar kabupaten_kota
        varchar kecamatan
        varchar kelurahan_desa
        varchar kode_pos
        varchar proposal_file
        varchar sertifikat_nik_file
        varchar status
        varchar status_pemeriksaan
        text catatan_pemeriksaan
        varchar surat_penolakan_file
        timestamp tanggal_pengajuan
    }

    surat_persetujuan {
        uuid surat_id PK
        uuid pengajuan_id FK, UK
        varchar nomor_surat
        varchar file_path
        date tanggal_terbit
        varchar status
        text catatan
        timestamp tanggal_konfirmasi
    }

    survey_lapangan {
        uuid survey_id PK
        uuid pengajuan_id FK, UK
        date tanggal_survey
        varchar status
        text catatan
    }

    laporan_kegiatan {
        uuid laporan_id PK
        uuid pengajuan_id FK, UK
        varchar file_laporan
        varchar template_file
        varchar status
        text catatan_admin
        timestamp tanggal_upload
    }

    pencairan_dana {
        uuid pencairan_id PK
        uuid pengajuan_id FK, UK
        varchar bukti_transfer
        date tanggal_pencairan
        decimal total_dana
        varchar status
        text catatan
    }

    pengiriman_sarana {
        uuid pengiriman_id PK
        uuid pengajuan_id FK, UK
        date tanggal_pengiriman
        varchar bukti_pengiriman
        text catatan
        varchar status
    }

    notifikasi {
        uuid notifikasi_id PK
        uuid user_id FK
        varchar judul
        text pesan
        boolean status_baca
        timestamp created_at
    }

    reg_provinsi {
        varchar id PK
        varchar name
    }

    reg_kabupaten {
        varchar id PK
        varchar provinsi_id FK
        varchar name
    }

    reg_kecamatan {
        varchar id PK
        varchar kabupaten_id FK
        varchar name
    }

    reg_kelurahan {
        varchar id PK
        varchar kecamatan_id FK
        varchar name
    }

    web_visits {
        serial id PK
        varchar path
        varchar ip_address
        varchar user_agent
        varchar visitor_id
        date visit_date
        timestamp visited_at
    }

    users ||--o| lembaga_budaya : "profile"
    users ||--o{ notifikasi : "receives"
    lembaga_budaya ||--o| kepala_lembaga : "headed_by"
    lembaga_budaya ||--o| sertifikat_nik : "holds"
    lembaga_budaya ||--o{ pengajuan : "submits"
    jenis_fasilitasi ||--o{ paket_fasilitasi : "contains"
    jenis_fasilitasi ||--o{ pengajuan : "categorizes"
    paket_fasilitasi ||--o{ pengajuan : "specifies"
    pengajuan ||--o| surat_persetujuan : "approved_by"
    pengajuan ||--o| survey_lapangan : "surveyed_by"
    pengajuan ||--o| laporan_kegiatan : "reported_by"
    pengajuan ||--o| pencairan_dana : "disbursed_by"
    pengajuan ||--o| pengiriman_sarana : "shipped_by"
    reg_provinsi ||--o{ reg_kabupaten : "contains"
    reg_kabupaten ||--o{ reg_kecamatan : "contains"
    reg_kecamatan ||--o{ reg_kelurahan : "contains"
```
