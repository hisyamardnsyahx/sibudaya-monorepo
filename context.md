{
  "project": {
    "name": "Sibudaya-be",
    "description": "Backend API for managing cultural institutions (Lembaga Budaya) and facilitation submissions (Pengajuan Fasilitasi).",
    "type": "Backend API"
  },
  "stack": {
    "framework": "NestJS",
    "orm": "Prisma",
    "database": "PostgreSQL",
    "auth": "JWT, Passport (Local/JWT), bcryptjs",
    "validation": "class-validator",
    "storage": "Local file system (/uploads)",
    "mail": "Resend"
  },
  "architecture": {
    "pattern": "Modular Monolith",
    "notes": [
      "Standard NestJS Modules, Controllers, Services pattern.",
      "Prisma as the central ORM for all database operations."
    ],
    "apiPattern": "RESTful API",
    "authenticationFlow": "Email/password login generating JWT. JWT used for authorization via Passport strategies."
  },
  "modules": [
    {
      "name": "auth",
      "responsibility": "Authentication and authorization logic (JWT, Passport).",
      "importantFiles": [
        "src/auth/"
      ]
    },
    {
      "name": "lembaga",
      "responsibility": "Management and verification of cultural institutions, heads, and certificates.",
      "importantFiles": [
        "src/lembaga/"
      ]
    },
    {
      "name": "fasilitasi",
      "responsibility": "Management of facilitation types and packages.",
      "importantFiles": [
        "src/fasilitasi/"
      ]
    },
    {
      "name": "pengajuan",
      "responsibility": "Core system for proposals, including tracking status (submission, review, survey, disbursement, reporting).",
      "importantFiles": [
        "src/pengajuan/"
      ]
    },
    {
      "name": "notifikasi",
      "responsibility": "In-app notifications system.",
      "importantFiles": [
        "src/notifikasi/"
      ]
    },
    {
      "name": "mail",
      "responsibility": "Email service integration using Resend.",
      "importantFiles": [
        "src/mail/"
      ]
    },
    {
      "name": "admin",
      "responsibility": "Admin-specific operations.",
      "importantFiles": [
        "src/admin/"
      ]
    },
    {
      "name": "common",
      "responsibility": "Shared utilities, decorators, guards, filters, etc.",
      "importantFiles": [
        "src/common/"
      ]
    },
    {
      "name": "region",
      "responsibility": "Public endpoints to fetch regional hierarchy (Provinsi, Kabupaten, Kecamatan, Kelurahan) for dropdowns.",
      "importantFiles": [
        "src/common/region/"
      ]
    },
    {
      "name": "analytics",
      "responsibility": "Public POST /analytics/visit endpoint to record web page visits. AnalyticsService.countVisits() is used by admin dashboard to display jumlah_kunjungan_web.",
      "importantFiles": [
        "src/analytics/"
      ]
    }
  ],
  "businessFlow": [
    "User registers an account",
    "User registers a Lembaga Budaya profile and uploads documents",
    "Admin verifies Lembaga Budaya, Kepala Lembaga, and Sertifikat NIK",
    "Verified Lembaga submits 'Pengajuan' for a specific 'Paket Fasilitasi'",
    "Admin reviews the submission (Pemeriksaan, Surat Persetujuan, Survey Lapangan, Pencairan Dana, Pengiriman Sarana, Laporan Kegiatan)",
    "System sends notifications/emails on status changes"
  ],
  "databaseNotes": {
    "importantRelations": [
      "users 1:1 lembaga_budaya",
      "lembaga_budaya 1:1 kepala_lembaga",
      "lembaga_budaya 1:1 sertifikat_nik",
      "lembaga_budaya 1:N pengajuan",
      "jenis_fasilitasi 1:N paket_fasilitasi",
      "pengajuan 1:1 surat_persetujuan",
      "pengajuan 1:1 survey_lapangan",
      "pengajuan 1:1 laporan_kegiatan",
      "pengajuan 1:1 pencairan_dana",
      "pengajuan 1:1 pengiriman_sarana",
      "reg_provinsi 1:N reg_kabupaten 1:N reg_kecamatan 1:N reg_kelurahan"
    ],
    "additionalModels": [
      "web_visits: tracks page visits from Frontend (path, ip_address, user_agent, visited_at)"
    ],
    "patterns": [
      "UUIDs used as primary keys for most models.",
      "Cascading deletes generally set from parent to child (e.g., users -> lembaga_budaya -> kepala_lembaga)."
    ]
  },
  "conventions": {
    "naming": "camelCase for TS code, snake_case for database models/fields",
    "dtoPattern": "NestJS standard with class-validator decorators",
    "servicePattern": "Business logic encapsulated in Services, injected into Controllers",
    "prismaUsage": "Exclusive use of PrismaService for database access"
  },
  "activeFeatures": [
    "Authentication",
    "Lembaga Budaya Management",
    "Fasilitasi Management",
    "Pengajuan (Submission) System",
    "Notification & Mailing"
  ],
  "constraints": [
    "Database is PostgreSQL",
    "Uploads are stored locally in /uploads",
    "Requires Resend for email"
  ],
  "currentState": {
    "summary": "Project initialized with Prisma schema and modular NestJS architecture. Phase 1 Authentication is implemented with dual login (NIK/Email), email verification flow on registration, and forgot-password via email.",
    "recentChanges": [
      "Initialized gemini.md documentation on 2026-05-10.",
      "Initialized context.md on 2026-05-10.",
      "Implemented Email Verification flow on register (no auto-login) and rate-limited resend on 2026-05-10.",
      "Updated Forgot Password flow to use email instead of NIK on 2026-05-10.",
      "Added FrekuensiPengajuan enum and 1-year validation logic for specific fasilitasi packages on 2026-05-10.",
      "Added avatar_file to users and implemented Admin API for managing Lembaga Budaya accounts on 2026-05-11.",
      "Added Regional database (Provinsi, Kabupaten, Kecamatan, Kelurahan) and integrated into Register and Admin workflows on 2026-05-11.",
      "Added AnalyticsModule (web_visits table + POST /analytics/visit) and updated admin dashboard to return jumlah_nik_terdaftar & jumlah_kunjungan_web on 2026-05-11.",
      "Upgraded findAll to return pagination meta (total, page, limit, total_pages) on 2026-05-11.",
      "Added GET /admin/pengajuan/statistik/paket for breakdown per paket and GET /admin/pengajuan/export/csv for Excel-compatible CSV export on 2026-05-11.",
      "Created FRONTEND_INTEGRATION.md with full implementation guide for Frontend Developer on 2026-05-11."
    ]
  }
}
