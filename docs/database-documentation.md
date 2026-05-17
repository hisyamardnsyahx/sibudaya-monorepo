# Dokumentasi Database & ERD — Sibudaya-be

Dokumen ini ditujukan untuk Project Manager (PM) dan Tim Teknis untuk memahami struktur data, relasi antar tabel, dan aturan bisnis yang diterapkan pada database proyek Sibudaya.

---

## 📊 Entity Relationship Diagram (ERD)

Berikut adalah visualisasi hubungan antar tabel menggunakan Mermaid. Diagram ini menunjukkan bagaimana data saling terhubung di dalam sistem.

```mermaid
erDiagram
    %% Core Entities
    users ||--o| lembaga_budaya : "1:1 (Lembaga terikat ke User)"
    users ||--o{ notifikasi : "1:N (User menerima notifikasi)"
    
    lembaga_budaya ||--o| kepala_lembaga : "1:1 (Profil Kepala Lembaga)"
    lembaga_budaya ||--o| sertifikat_nik : "1:1 (Sertifikat NIK)"
    lembaga_budaya ||--o{ pengajuan : "1:N (Lembaga mengajukan fasilitasi)"
    
    jenis_fasilitasi ||--o{ paket_fasilitasi : "1:N (Jenis punya banyak paket)"
    jenis_fasilitasi ||--o{ pengajuan : "1:N (Kategori pengajuan)"
    paket_fasilitasi ||--o{ pengajuan : "1:N (Paket yang dipilih)"
    
    %% Pengajuan Workflow
    pengajuan ||--o| surat_persetujuan : "1:1 (Surat yang diterbitkan)"
    pengajuan ||--o| survey_lapangan : "1:1 (Agenda survey)"
    pengajuan ||--o| laporan_kegiatan : "1:1 (Laporan dari user)"
    pengajuan ||--o| pencairan_dana : "1:1 (Bukti transfer uang)"
    pengajuan ||--o| pengiriman_sarana : "1:1 (Bukti kirim barang)"
    
    %% Regional Data
    reg_provinsi ||--o{ reg_kabupaten : "1:N"
    reg_kabupaten ||--o{ reg_kecamatan : "1:N"
    reg_kecamatan ||--o{ reg_kelurahan : "1:N"
```

---

## 🗃️ Kamus Data (Data Dictionary)

### 1. Tabel Inti (Core Tables)

#### `users`
Menyimpan data akun dasar untuk semua pengguna (Lembaga, Admin, Super Admin).
- `user_id` (UUID, PK): Identifier unik.
- `email` (String, Unique): Digunakan untuk login dan notifikasi email.
- `role` (String): Hak akses (`USER`, `ADMIN`, `SUPER_ADMIN`).
- `is_email_verified` (Boolean): Status verifikasi email (wajib `true` untuk akses penuh).

#### `lembaga_budaya`
Menyimpan profil lengkap lembaga kebudayaan.
- `lembaga_id` (UUID, PK): Identifier unik.
- `user_id` (UUID, FK): Relasi ke tabel `users`.
- `nama_lembaga` (String): Nama resmi sanggar/lembaga.
- `status_verifikasi` (String): Status akun (`PENDING`, `VERIFIED`, `DITOLAK`).

#### `kepala_lembaga`
Data pribadi pimpinan lembaga.
- `kepala_id` (UUID, PK): Identifier unik.
- `lembaga_id` (UUID, FK): Relasi ke `lembaga_budaya`.
- `nik_ktp` (String, Unique): NIK KTP pimpinan.

---

### 2. Tabel Master Fasilitasi

#### `jenis_fasilitasi`
Kategori besar bantuan yang disediakan.
- `jenis_fasilitasi_id` (Int, PK): 1 = Pentas, 2 = Hibah.
- `nama` (String): Nama jenis fasilitasi.

#### `paket_fasilitasi`
Paket spesifik di bawah jenis fasilitasi.
- `paket_id` (UUID, PK): Identifier unik.
- `nama_paket` (String): Misal "Pentas Seni", "Pembinaan Sanggar".
- `kuota` (Int): Batas maksimal penerima.
- `frekuensi_pengajuan` (Enum): `SEKALI_SETAHUN` atau `BERKALI_KALI`.

---

### 3. Tabel Transaksi & Workflow (`pengajuan`)

#### `pengajuan`
Tabel utama yang mencatat setiap permohonan bantuan dari lembaga.
- `pengajuan_id` (UUID, PK): Identifier unik.
- `lembaga_id` (UUID, FK): Lembaga yang mengajukan.
- `paket_id` (UUID, FK): Paket yang dipilih.
- `status` (String): Status alur besar (`DALAM_PROSES`, `SELESAI`, `DITOLAK`).
- `status_pemeriksaan` (String): Status di tahap verifikasi berkas.

#### Tabel Pendukung Workflow (1:1 dengan `pengajuan`)
Setiap tahap dalam proses pengajuan memiliki tabel pencatatan sendiri untuk menjaga riwayat dan bukti:
- `survey_lapangan`: Mencatat tanggal dan hasil survey fisik ke lokasi lembaga.
- `surat_persetujuan`: Menyimpan nomor surat dan file PDF persetujuan dari dinas.
- `laporan_kegiatan`: Tempat lembaga mengunggah laporan setelah kegiatan selesai.
- `pencairan_dana`: Bukti transfer uang (untuk fasilitasi berupa uang/pentas).
- `pengiriman_sarana`: Bukti pengiriman barang (untuk fasilitasi berupa barang/hibah).

---

### 4. Tabel Pendukung Lainnya

#### `web_visits`
Digunakan untuk fitur analitik internal.
- `id` (Int, PK): Auto increment.
- `path` (String): Halaman yang dikunjungi (misal `/dashboard`).
- `visitor_id` (String): ID anonim browser untuk menghitung kunjungan unik.
- `visit_date` (Date): Tanggal bucket kunjungan unik harian.
- `visited_at` (DateTime): Waktu kunjungan.

Constraint unik: kombinasi `visitor_id` + `visit_date`, sehingga perpindahan halaman oleh browser yang sama pada hari yang sama tidak menambah hitungan kunjungan.

#### Tabel Wilayah (`reg_provinsi`, `reg_kabupaten`, `reg_kecamatan`, `reg_kelurahan`)
Data master wilayah (hirarki 4 tingkat) khusus untuk Daerah Istimewa Yogyakarta (DIY) guna validasi alamat.

---

## 📌 Aturan Bisnis Penting (Business Rules)
1. **Satu Akun Satu Lembaga**: Satu `users` dengan role `USER` hanya boleh memiliki satu profil `lembaga_budaya`.
2. **Aturan Frekuensi Pengajuan**: Jika sebuah paket diatur sebagai `SEKALI_SETAHUN`, lembaga yang sudah mengajukan (dan tidak ditolak) tidak boleh mengajukan paket lain dalam kategori yang sama di tahun yang sama.
3. **Verifikasi Bertahap**: Pengajuan tidak bisa lanjut ke tahap pencairan sebelum tahap pemeriksaan dan survey selesai/disetujui.
