# 🚀 Deployment Guide — Sibudaya-be

Panduan lengkap untuk deploy Sibudaya backend ke VPS menggunakan Docker, Nginx, dan GitHub Actions CI/CD.

---

## 📋 Daftar Isi

1. [Arsitektur Deployment](#1-arsitektur-deployment)
2. [Persiapan VPS](#2-persiapan-vps)
3. [Konfigurasi Environment](#3-konfigurasi-environment)
4. [Deploy Manual (Pertama Kali)](#4-deploy-manual-pertama-kali)
5. [Setup CI/CD GitHub Actions](#5-setup-cicd-github-actions)
6. [Setup SSL (HTTPS)](#6-setup-ssl-https)
7. [Perintah Operasional](#7-perintah-operasional)
8. [Troubleshooting](#8-troubleshooting)

---

## 1. Arsitektur Deployment

```
Internet
   │
   ▼
┌──────────────────────┐
│    Nginx (port 80/443)│  ← Reverse proxy, rate limiting, SSL termination
│    Container          │
└──────────┬───────────┘
           │  proxy_pass :3000
           ▼
┌──────────────────────┐
│  NestJS API (port 3000)│  ← Application container (non-root user)
│  Container             │
└──────────┬─────────────┘
           │  TCP :5432
           ▼
┌──────────────────────┐
│  PostgreSQL 16        │  ← Database container with persistent volume
│  Container            │
└──────────────────────┘
           │
     [pgdata volume]     ← Data persists across restarts
     [uploads volume]    ← User uploaded files persist
```

Semua container berjalan dalam **Docker network** terisolasi bernama `sibudaya-net`.

---

## 2. Persiapan VPS

### 2.1 Koneksi ke VPS

```bash
ssh <YOUR_VPS_USERNAME>@<YOUR_VPS_IP>
```

### 2.2 Update Sistem & Install Dependencies

```bash
# Update packages
sudo apt update && sudo apt upgrade -y

# Install essential tools
sudo apt install -y curl git ufw fail2ban
```

### 2.3 Install Docker & Docker Compose

```bash
# Install Docker
curl -fsSL https://get.docker.com | sudo sh

# Add user to docker group (no need for sudo later)
# Catatan: $USER adalah variabel sistem yang otomatis mengambil username kamu saat ini. 
# Jika kamu login sebagai root tapi ingin menambahkan user lain, ganti $USER dengan username tujuan.
sudo usermod -aG docker $USER

# Enable Docker on boot
sudo systemctl enable docker
sudo systemctl start docker

# Verify installation
docker --version
docker compose version
```

> ⚠️ **Logout dan login ulang** agar group `docker` berlaku: `exit` lalu SSH kembali.

### 2.4 Konfigurasi Firewall (UFW)

```bash
# Allow SSH (WAJIB dilakukan pertama!)
sudo ufw allow OpenSSH

# Allow HTTP & HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw --force enable

# Verify
sudo ufw status verbose
```

Output yang diharapkan:
```
Status: active
To                         Action      From
--                         ------      ----
OpenSSH                    ALLOW       Anywhere
80/tcp                     ALLOW       Anywhere
443/tcp                    ALLOW       Anywhere
```

> ❌ **JANGAN** expose port 5432 (PostgreSQL) ke publik. Database hanya diakses via Docker network internal.

### 2.5 Konfigurasi Fail2ban (Anti Brute-force)

```bash
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### 2.6 Clone Repository

```bash
cd ~
git clone https://github.com/Ghanz08/Sibudaya-be.git sibudaya-be
cd sibudaya-be
```

---

## 3. Konfigurasi Environment

### 3.1 Buat File `.env` di Server

```bash
cd ~/sibudaya-be
nano .env
```

Isi dengan konfigurasi berikut (ganti semua placeholder):

```env
# ── Database ─────────────────────────────────────────────────────────────────
DB_USER=sibudaya
DB_PASSWORD=<YOUR_DB_PASSWORD>
DB_NAME=fasilitasi_dinas

# ── App ──────────────────────────────────────────────────────────────────────
APP_PORT=3000
FRONTEND_URL=<YOUR_FRONTEND_URL>

# ── JWT ──────────────────────────────────────────────────────────────────────
JWT_SECRET=<YOUR_JWT_SECRET>
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=<YOUR_JWT_REFRESH_SECRET>
JWT_REFRESH_EXPIRES_IN=7d

# ── Email (Resend) ──────────────────────────────────────────────────────────
RESEND_API_KEY=<YOUR_RESEND_API_KEY>
RESEND_FROM_EMAIL=<YOUR_RESEND_FROM_EMAIL>

# ── Admin Seed Credentials ──────────────────────────────────────────────────
ADMIN_EMAIL=admin@fasilitasi.go.id
ADMIN_PASSWORD=<YOUR_ADMIN_PASSWORD>
ADMIN_DEFAULT_PASSWORD=<YOUR_ADMIN_DEFAULT_PASSWORD>
SUPER_ADMIN_EMAIL=superadmin@fasilitasi.go.id
SUPER_ADMIN_PASSWORD=<YOUR_SUPER_ADMIN_PASSWORD>
```

### 3.2 Generate JWT Secrets

Jalankan di lokal untuk membuat secret yang kuat:

```bash
# JWT_SECRET
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# JWT_REFRESH_SECRET (harus berbeda!)
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 3.3 Checklist Environment Variables

| Variable | Contoh | Wajib | Keterangan |
|---|---|---|---|
| `DB_USER` | `sibudaya` | ✅ | Username PostgreSQL |
| `DB_PASSWORD` | `S3cur3P@ssw0rd!` | ✅ | Password PostgreSQL (min. 16 karakter) |
| `DB_NAME` | `fasilitasi_dinas` | ✅ | Nama database |
| `APP_PORT` | `3000` | ❌ | Port mapping host (default: 3000) |
| `FRONTEND_URL` | `https://sibudaya.diy.go.id` | ✅ | Dipakai untuk CORS dan link email |
| `JWT_SECRET` | `(hex 128 chars)` | ✅ | Secret access token |
| `JWT_EXPIRES_IN` | `15m` | ❌ | Masa berlaku access token |
| `JWT_REFRESH_SECRET` | `(hex 128 chars)` | ✅ | Secret refresh token |
| `JWT_REFRESH_EXPIRES_IN` | `7d` | ❌ | Masa berlaku refresh token |
| `RESEND_API_KEY` | `re_xxxx` | ❌ | API key Resend untuk kirim email |
| `RESEND_FROM_EMAIL` | `noreply@domain.com` | ❌ | Alamat pengirim email |
| `ADMIN_EMAIL` | `admin@fasilitasi.go.id` | ❌ | Email admin default (seed) |
| `ADMIN_PASSWORD` | `Admin@2026!` | ❌ | Password admin default (seed) |
| `SUPER_ADMIN_EMAIL` | `superadmin@fasilitasi.go.id` | ❌ | Email super admin (seed) |
| `SUPER_ADMIN_PASSWORD` | `SuperAdmin@2026!` | ❌ | Password super admin (seed) |

---

## 4. Deploy Manual (Pertama Kali)

### 4.1 Build dan Jalankan

```bash
cd ~/sibudaya-be

# Build dan start semua container
docker compose up -d --build

# Lihat status container
docker compose ps

# Cek logs real-time
docker compose logs -f api
```

### 4.2 Jalankan Migrasi Database

```bash
# Jalankan migrasi Prisma
docker compose exec api npx prisma migrate deploy

# Seed data awal (users, fasilitasi, wilayah)
docker compose exec api npx prisma db seed
```

### 4.3 Verifikasi

```bash
# Test health endpoint
curl http://localhost/api/v1/health

# Atau dari luar server
curl http://<YOUR_VPS_IP>/api/v1/health
```

Response yang diharapkan:
```json
{
  "status": "ok",
  "uptime": 12.34,
  "timestamp": "2026-05-11T..."
}
```

---

## 5. Setup CI/CD GitHub Actions

### 5.1 Tambahkan GitHub Secrets

Buka **Repository → Settings → Secrets and variables → Actions**, lalu tambahkan:

| Secret Name | Deskripsi | Contoh |
|---|---|---|
| `VPS_HOST` | IP address VPS | `103.247.8.141` |
| `VPS_USERNAME` | Username SSH | `root` atau user lain |
| `VPS_SSH_KEY` | Private key SSH (isi seluruh file) | `-----BEGIN OPENSSH PRIVATE KEY-----...` |
| `VPS_PORT` | Port SSH (opsional, default 22) | `22` |

### 5.2 Setup SSH Key di VPS

```bash
# Di LOCAL machine: generate SSH key pair
ssh-keygen -t ed25519 -C "github-actions-deploy" -f ~/.ssh/sibudaya_deploy

# Copy public key ke VPS
ssh-copy-id -i ~/.ssh/sibudaya_deploy.pub <YOUR_VPS_USERNAME>@<YOUR_VPS_IP>

# Tampilkan private key (ini yang dimasukkan ke GitHub Secret VPS_SSH_KEY)
cat ~/.ssh/sibudaya_deploy
```

### 5.3 Alur CI/CD

```
Push ke main → GitHub Actions:
   ├── Job 1: CI
   │   ├── Install dependencies
   │   ├── Generate Prisma client
   │   ├── Typecheck (tsc --noEmit)
   │   ├── Unit tests
   │   └── Build
   │
   └── Job 2: Deploy (hanya jika CI pass)
       ├── SSH ke VPS
       ├── git pull origin main
       ├── docker compose up -d --build
       ├── prisma migrate deploy
       └── prisma db seed
```

---

## 6. Setup SSL (HTTPS)

> ⚠️ **PENTING:** Sertifikat SSL (Let's Encrypt/Certbot) **wajib membutuhkan nama domain resmi** (misal: `api.domain.com` atau `sibudaya.go.id`). Certbot tidak bisa menerbitkan SSL untuk IP Address berupa angka (seperti `103.247.x.x`). 
> **Jika kamu belum punya domain, LEWATI seluruh Step 6 ini.** Aplikasimu akan tetap berjalan normal menggunakan HTTP biasa di port 80.

### 6.1 Install Certbot

```bash
sudo apt install -y certbot
```

### 6.2 Generate Sertifikat

```bash
# Stop nginx dulu (agar port 80 bebas untuk certbot)
docker compose stop nginx

# Generate sertifikat
sudo certbot certonly --standalone -d <YOUR_DOMAIN>

# Copy sertifikat ke direktori project
sudo cp /etc/letsencrypt/live/<YOUR_DOMAIN>/fullchain.pem ~/sibudaya-be/nginx/ssl/
sudo cp /etc/letsencrypt/live/<YOUR_DOMAIN>/privkey.pem ~/sibudaya-be/nginx/ssl/
sudo chown $USER:$USER ~/sibudaya-be/nginx/ssl/*.pem
```

### 6.3 Update Nginx Config untuk HTTPS

Edit `nginx/default.conf`, tambahkan block SSL:

```nginx
server {
    listen 443 ssl http2;
    server_name <YOUR_DOMAIN>;

    ssl_certificate     /etc/nginx/ssl/fullchain.pem;
    ssl_certificate_key /etc/nginx/ssl/privkey.pem;

    # ... (salin semua location block dari config HTTP) ...
}

# Redirect HTTP → HTTPS
server {
    listen 80;
    server_name <YOUR_DOMAIN>;
    return 301 https://$host$request_uri;
}
```

### 6.4 Auto-Renew Sertifikat (Crontab)

```bash
# Tambah ke crontab
(crontab -l 2>/dev/null; echo "0 3 * * 1 certbot renew --quiet && cp /etc/letsencrypt/live/<YOUR_DOMAIN>/*.pem ~/sibudaya-be/nginx/ssl/ && docker compose -f ~/sibudaya-be/docker-compose.yml restart nginx") | crontab -
```

---

## 7. Perintah Operasional

### Container Management

```bash
cd ~/sibudaya-be

# Start semua
docker compose up -d

# Stop semua
docker compose down

# Restart satu service
docker compose restart api

# Rebuild setelah update code
docker compose up -d --build api

# Lihat logs real-time
docker compose logs -f api
docker compose logs -f db
docker compose logs -f nginx
```

### Database

```bash
# Masuk ke PostgreSQL shell
docker compose exec db psql -U sibudaya -d fasilitasi_dinas

# Backup database
docker compose exec db pg_dump -U sibudaya fasilitasi_dinas > backup_$(date +%Y%m%d).sql

# Restore database
cat backup_20260511.sql | docker compose exec -T db psql -U sibudaya -d fasilitasi_dinas

# Jalankan migrasi
docker compose exec api npx prisma migrate deploy
```

### Rollout / Rollback (Auth NIK Login Hardening)

Jalankan urutan berikut untuk deployment perubahan auth hardening secara aman.

#### Rollout (urutan wajib)

```bash
# 1) Backup database sebelum perubahan
pg_dump --clean --if-exists "$DATABASE_URL" > .omo/evidence/pre-auth-hardening-backup.sql

# 2) Deploy migration
npx prisma migrate deploy

# 3) Verifikasi migration status
npx prisma migrate status

# 4) Verifikasi kualitas aplikasi
pnpm lint:check
pnpm test
pnpm build
```

#### Rollback (restore backup)

Jika rollout gagal setelah migrasi/deploy, restore dari backup pra-hardening:

```bash
psql "$DATABASE_URL" < .omo/evidence/pre-auth-hardening-backup.sql
```

### Monitoring

```bash
# Cek resource usage
docker stats

# Cek disk usage
df -h
docker system df
```

---

## 8. Troubleshooting

### Container tidak mau start

```bash
# Cek logs lengkap
docker compose logs --tail=50 api

# Cek environment
docker compose exec api env | sort
```

### Database connection refused

```bash
# Pastikan container db healthy
docker compose ps db

# Test koneksi dari container api
docker compose exec api sh -c "nc -zv db 5432"
```

### Migrasi gagal

```bash
# Reset migrasi (⚠️ HAPUS SEMUA DATA!)
docker compose exec api npx prisma migrate reset --force

# Atau deploy ulang
docker compose exec api npx prisma migrate deploy
```

### Port 80 sudah digunakan

```bash
# Cek proses yang pakai port 80
sudo lsof -i :80

# Kill proses (contoh: apache)
sudo systemctl stop apache2
sudo systemctl disable apache2
```

---

## 📁 File Structure (Deployment)

```
sibudaya-be/
├── .dockerignore              # Exclude files from Docker build
├── .env                       # ⚠️ HANYA DI SERVER (tidak di-commit)
├── .env.example               # Template untuk .env
├── .github/workflows/
│   ├── ci.yml                 # CI: typecheck + test + build
│   └── deploy.yml             # CD: deploy ke VPS via SSH
├── docker-compose.yml         # Orchestrate: db + api + nginx
├── Dockerfile                 # Multi-stage build untuk NestJS
├── nginx/
│   ├── default.conf           # Nginx reverse proxy config
│   └── ssl/                   # SSL certificates (HTTPS)
│       ├── fullchain.pem
│       └── privkey.pem
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
└── src/
    └── ...
```
