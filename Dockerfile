# syntax=docker/dockerfile:1.7

# ── Stage 1: Install all dependencies ─────────────────────────────────────────
FROM node:22-alpine AS deps

RUN corepack enable && corepack prepare pnpm@10.5.2 --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml ./

RUN --mount=type=cache,id=sibudaya-be-pnpm-store,target=/pnpm/store \
    pnpm config set store-dir /pnpm/store && \
    pnpm config set fetch-retries 5 && \
    pnpm config set fetch-retry-mintimeout 20000 && \
    pnpm config set fetch-retry-maxtimeout 120000 && \
    pnpm install --frozen-lockfile --ignore-scripts --prefer-offline

# ── Stage 2: Prune to production deps only ────────────────────────────────────
# Stage ini hanya bergantung pada package.json + pnpm-lock.yaml
# Tidak akan rebuild hanya karena perubahan source code
FROM node:22-alpine AS prod-deps

RUN corepack enable && corepack prepare pnpm@10.5.2 --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
COPY --from=deps /app/node_modules ./node_modules

RUN --mount=type=cache,id=sibudaya-be-pnpm-store,target=/pnpm/store \
    pnpm config set store-dir /pnpm/store && \
    pnpm prune --prod --ignore-scripts

# ── Stage 3: Build ─────────────────────────────────────────────────────────────
FROM node:22-alpine AS builder

RUN corepack enable && corepack prepare pnpm@10.5.2 --activate

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN pnpm prisma generate

RUN pnpm build

# ── Stage 4: Production ────────────────────────────────────────────────────────
FROM node:22-alpine AS production

RUN apk add --no-cache dumb-init

RUN addgroup -g 1001 -S nestjs && \
    adduser -S nestjs -u 1001 -G nestjs

WORKDIR /app

COPY --from=prod-deps --chown=nestjs:nestjs /app/node_modules  ./node_modules
COPY --from=builder   --chown=nestjs:nestjs /app/dist          ./dist
COPY --from=builder   --chown=nestjs:nestjs /app/package.json  ./package.json
COPY --from=builder   --chown=nestjs:nestjs /app/prisma        ./prisma
COPY --from=builder   --chown=nestjs:nestjs /app/prisma.config.ts ./prisma.config.ts

RUN mkdir -p /app/uploads && chown -R nestjs:nestjs /app/uploads

USER nestjs

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["dumb-init", "node", "dist/main.js"]