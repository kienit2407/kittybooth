# KittyBooth — System Architecture

## 1. Overview
KittyBooth is a Next.js App Router (TypeScript strict) full-stack application deployed on Vercel, backed by **Neon PostgreSQL (Drizzle ORM)** and **Cloudflare R2** object storage.

## 2. Route & Module Boundaries
- **User Studio (`src/app/(studio)/`):** Public Vietnamese-only v1 photobooth experience (Landing, Capture, Editor, IndexedDB Gallery).
  - Hard Desktop vs. Mobile view separation: `src/features/studio/views/desktop/` vs `src/features/studio/views/mobile/`.
  - Shared pure engine logic (`src/features/studio/core/`) contains zero React/DOM UI code.
  - Shared hooks (`src/features/studio/hooks/`) connect `core/` to views.
- **Protected Admin (`src/app/(admin)/admin/`):** Frame, Category, Sticker CRUD and Konva Visual Slot Editor (`src/features/admin/`).
  - Protected via Edge middleware (`src/middleware.ts`) verifying HMAC-SHA256 signed HTTP-only session cookies issued after Google OAuth + `ADMIN_ALLOWED_EMAILS` allowlist validation.
- **Versioned REST API (`src/app/api/v1/`):** Shared contract for Web v1 and future Flutter v2 client.

## 3. Database Schema (Neon PostgreSQL)
Defined in `src/lib/db/schema.ts`:
- `categories`: `id`, `name`, `slug` (unique), `sort_order`, `is_active`, `created_at`
- `frames`: `id`, `category_id` (FK → `categories.id`), `source_filename` (unique, idempotent seed key), `name`, `frame_shape` (`square | bigrectangle | grid | custom`), `layout_type` (`standard | custom_5`), `image_url`, `thumbnail_url`, `canvas_width`, `canvas_height`, `slots` (JSONB normalized `0..1` + `rotation`), `visible_locales` (JSONB nullable, reserved for v2), `is_pro` (boolean, default `false`), `is_verified` (boolean, default `false`), `created_at`, `updated_at`
- `stickers`: `id`, `name`, `category`, `image_url`, `is_active`, `sort_order`, `created_at`

## 4. Storage Layout (Cloudflare R2)
- `frames/raw/<filename>.png` — Original transparent PNG frames
- `frames/thumbs/<filename>.webp` — 480px WebP thumbnails
- `stickers/<category>/<filename>.(png|svg)` — Draggable sticker assets
- `kittybooth-assets` is public catalog storage only; legacy `temp/` remains under its original one-day lifecycle.
- `kittybooth-qr-private/temp/<uuid>.png` — Private QR exports. Public access OFF; one-day lifecycle scoped to `temp/` (physical R2 deletion is asynchronous). Upload stays direct to R2; the app signs an immutable 24-hour QR expiry based on object creation, then redirects to an R2 GET signed for at most 60 seconds and never beyond the original deadline. No-store on the object and redirect.

## 5. REST API Contract (`/api/v1/*`)
- `GET /api/v1/health` — Live Neon DB + R2 bucket connectivity probe
- `GET /api/v1/admin/auth/login` — Redirects to Google OAuth consent screen with CSRF `state` cookie
- `GET /api/v1/admin/auth/callback` — Verifies `state`, exchanges code, checks `ADMIN_ALLOWED_EMAILS`, sets signed HTTP-only cookie
- `POST /api/v1/admin/auth/logout` — Clears admin session cookie
- `GET /api/v1/admin/auth/me` — Returns current authenticated admin session or `401`
- `GET /api/v1/categories` — Active categories ordered by `sort_order` with live `frameCount`
- `GET /api/v1/frames` — Paginated public frame catalog with Zod-validated `category`, `q`, `shape`, `layout`, `page`, `limit`
- `GET /api/v1/stickers` — Active custom SVG stickers with `category` and `q` filters
- `POST /api/v1/exports/temp/direct` — Prepare/complete direct private R2 upload (PNG up to 12 MiB).
- `GET /api/v1/exports/temp/download/[token]` — Verify signed QR grant; 302 to R2 if valid, 410 after expiry, 404 for invalid signatures.
- *(Phase 3)* `/api/v1/admin/*` CRUD + presigned R2 upload routes.
