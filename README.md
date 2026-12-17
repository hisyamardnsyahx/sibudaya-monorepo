# Sibudaya Monorepo

Monorepo untuk proyek Sibudaya yang menggabungkan backend dan frontend.

## Tampilan UI

![Tampilan beranda layanan fasilitasi lembaga budaya DIY](docs/screenshots/homepage.png)

## Struktur Proyek

| Direktori | Deskripsi | Dokumentasi |
| --- | --- | --- |
| [`Sibudaya-be/`](./Sibudaya-be) | Backend API (NestJS + Prisma) | [README](./Sibudaya-be/README.md) |
| [`my-app/`](./my-app) | Frontend Web (Next.js + React + Tailwind CSS) | [README](./my-app/README.md) |

## Menjalankan Proyek

### Backend (`Sibudaya-be`)

```bash
cd Sibudaya-be
pnpm install
pnpm run start:dev
```

### Frontend (`my-app`)

```bash
cd my-app
pnpm install
pnpm run dev
```
