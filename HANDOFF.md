# HANDOFF.md — KittyBooth Session Handoff

## Current Status
- **Active Phase:** **Phase 6 — Print Reveal, Export HD, Story 9:16, QR 24h, IndexedDB Gallery & Landing COMPLETE** → **Ready to execute Phase 7 — Desktop View & Production Deploy**.
- **Master Plan:** `KITTYBOOTH_PLAN.md`
- **Design & Motion Spec:** `DESIGN_REFERENCE.md`
- **Locked Decisions:** `DECISIONS.md`
- **Architecture / Spec Docs:** `docs/ARCHITECTURE.md`, `docs/FRAME_ENGINE_SPEC.md`, `docs/ROADMAP.md`
- **Custom UX Skill:** `.agents/skills/production-ui-ux-craft/`
- **Live Data, Auth & Storage Verified:**
  - **Neon PostgreSQL (LIVE):** `7` active `categories`, `249` `frames` (`is_pro = false`, `249/249` normalized `slots`), `16` bespoke SVG `stickers`.
  - **Cloudflare R2 (LIVE):** `514` catalog assets + live `temp/<uuid>.png` QR uploads verified (`200 OK`, `image/png`, `Content-Disposition: inline; filename="KittyBooth_YYYYMMDD_HHmmss.png"`).
  - **Admin Auth (LIVE):** Google OAuth allowlist login verified end-to-end on Chrome (`/admin` & `/api/v1/admin/*`).
  - **Full End-to-End Studio Flow (LIVE):** `/` (3D Bento Landing) → `/studio?frameId=<id>` (Flow B Capture + Mix Mode) → Editor → Print Reveal + HD PNG + Story 9:16 + 24h QR + `/gallery` (IndexedDB) verified on Chrome Mobile `390×844` and Desktop `1440×900`.

## Completed in This Session (Phase 6 — 2026-12-22)
1. **100% Pure Export, Story 9:16, Share, QR & IndexedDB Core (`src/features/studio/core/` — Zero React/JSX):**
   - `export-engine.ts`: 2× HD PNG export (`computeHdDimensions` with mobile-safe `3200px` cap), `isPngMagicBytes` (8-byte PNG signature), `createThumbnailBlob` (480px WebP/PNG with immediate GPU canvas release), `releaseCanvasMemory`, `triggerBlobDownload`.
   - `story-renderer.ts`: `1080×1920` Story 9:16 renderer (`computeStoryStripRect`, 6 pastel presets + soft-blur background mode, drop shadow, and bespoke KittyBooth cat-mark footer pill).
   - `web-share.ts`: `navigator.share` / `canShare({ files })` wrapper with clean `AbortError` cancel handling and automatic download fallback.
   - `gallery-db.ts`: IndexedDB (`kittybooth_gallery` / `captures`) durable persistence waiting strictly on `tx.oncomplete` (catching commit-time `QuotaExceededError` / `AbortError` / private-browsing `SecurityError`), with `saveCapture`, `listCaptures`, `getCapture`, `countCaptures`, `deleteCapture`, `clearAllCaptures`.
   - `qr-svg.ts`: Bespoke KittyBooth-styled ISO/IEC 18004 SVG QR code builder (`qrcode` matrix → `#352824` on `#FFFEFA` SVG) + Zod-validated client for `POST /api/v1/exports/temp`.
2. **Public 24h Temporary QR Export API (`src/app/api/v1/exports/temp/route.ts` & `src/lib/exports/temp-export-guard.ts`):**
   - `POST /api/v1/exports/temp`: Edge-IP rate limiter (`15 req / 10 min`, prefers `x-vercel-forwarded-for` / `cf-connecting-ip` / `x-real-ip` / rightmost hop, hard-bounded `Map` eviction), `Content-Length` pre-check, early MIME/size validation, streaming `readFileWithByteLimit` (`<= 12MB`), 8-byte PNG magic bytes check, R2 upload to `temp/<uuid>.png` with `Content-Disposition: inline; filename="KittyBooth_YYYYMMDD_HHmmss.png"`, returns `{ url, expiresInHours: 24 }`.
3. **Shared Hooks, 11 Custom SVG Icons & Print Reveal Experience:**
   - `useLocalGallery.ts` & `useGalleryCount.ts`: Optimistic delete + 5s Undo Toast (`pagehide` + unmount flush with `kittyToast.dismiss`, rollback on IndexedDB error, zero self-flash via split count/external-save events, `refreshSeqRef` race guard), plus lightweight count-only hook for Landing badges.
   - `useExportFlow.ts` & `usePrintBake.ts`: Coordinates HD PNG download, lazy Story 9:16 pastel/blur generation (clearing stale blobs/URLs on change), Web Share API, cached 24h QR upload, and StrictMode-safe Print Reveal baking with `frameLoading`/`document.fonts.ready` sync + GPU canvas cleanup.
   - Hand-drew 11 new custom SVG icons (`8` Tier-2 + `3` Tier-1 cat-accented) and registered all in `src/components/icons/REGISTRY.md`.
   - Upgraded `EditorExportReadySheet.tsx` + `PrintRevealStage.tsx` + `PrintExportActions.tsx` + `StoryExportPanel.tsx` + nested `QrTransferDialog.tsx` (`KittyDialog` `nested` z-index support) wired directly from `"In ảnh →"` in Studio Editor.
4. **Local IndexedDB Gallery (`/gallery`) & Joyful 3D Bento Landing Page (`/`):**
   - `/gallery` (`GalleryClientLoader.tsx` with `dynamic(..., { ssr: false })`, `GalleryView.tsx`, `GalleryEmptyErrorStates.tsx`, `GalleryDetailDialog.tsx`): Full 7 UI states, privacy banner, full-res detail viewer, HD/Story/Share/QR/Video re-export, 5s Undo Toast delete, and `KittyDialog` Clear All confirmation.
   - `/` (`LandingPage.tsx`, `LandingHeroBento.tsx`, `LandingFeaturedFrames.tsx`, `LandingFrameCardGrid.tsx`, `LandingHowItWorksBento.tsx`): Replaced `FoundationShowcase` with 3D Bento Landing, interactive `KittyMascot`, live IndexedDB count badge, Neon DB / R2 Featured Frames with category filter chips deep-linking straight to Flow B (`/studio?frameId=<id>`), 3-step guide, and shared `KittyErrorBoundary`.
5. **Verification & Independent Review (`gemini-4-neon-high`):**
   - Unit tests (`npx tsx --test src/features/studio/core/__tests__/capture-core.test.ts src/features/studio/core/__tests__/editor-core.test.ts src/features/studio/core/__tests__/export-phase6.test.ts`): `22/22 PASS`.
   - Static checks: `npm run typecheck` (0 errors), `npm run lint` (0 warnings, 0 errors), `npm run build` (`10/10` pages clean: `/` `13.6 kB`, `/gallery` `1.54 kB`, `/studio` `2.94 kB`), `git diff --check` clean.
   - Live Chrome QA (`Desktop 1440×900` & `Mobile 390×844` against live Neon DB + R2): `100% PASS` across initial + post-fix re-verification (`0` console/hydration/CORS errors, `0` failed network requests, `0px` overflow, verified live `POST /api/v1/exports/temp` `200 OK` + R2 `temp/` `200 OK` PNG, Print Reveal `1063×3200px`, Story `1080×1920`, nested QR `z-index: 70`, and `/gallery` `0` skeleton flashes on delete/undo).
   - Independent Review (`gemini-4-neon-high`, read-only headless passes): caught 6 blockers (IndexedDB `tx.oncomplete`, Memory DoS streaming cap, rate-limit IP/Map bounds, stale Story blob/URL, `useLocalGallery` self-flash/undo/pagehide, `usePrintBake` StrictMode/`loadingdone` lifecycle) — all 6 fixed and re-verified with final verdict **`APPROVE` (0 blockers)**.

## Current Blockers / Notes for Next Session
- **Production R2 CORS & Lifecycle:** Localhost CORS (`http://localhost:3000`) and `temp/` uploads are confirmed working on R2; add production Vercel domain to R2 CORS and verify the 24h Lifecycle Rule on `temp/` in Phase 7.
- **Uncommitted Changes:** Phase 6 changes are verified locally and ready for anh Kiên to commit and push before starting Phase 7.

## Next Immediate Tasks (Phase 7 — Desktop View & Production Deploy)
1. Build dedicated PC Studio layout in `src/features/studio/views/desktop/` (3-column calm light-cream studio for Capture & Editor) reusing 100% of `core/` & `hooks/` and wiring into `StudioViewportHost.tsx`.
2. Run full `production-ui-ux-craft` pre-ship QA across PC (`1440×900`), Mobile (`390×844`), keyboard shortcuts (`Esc`, focus trap/return), and offline states.
3. Configure production environment variables, verify R2 24h Lifecycle Rule on `temp/` + production domain CORS, and deploy to Vercel.

## Known Constraints
- Never install or import `lucide-react`, `heroicons`, `react-icons`, or use emojis as UI icons; register every custom SVG icon in `src/components/icons/REGISTRY.md`.
- Never ship default/template library UI styling; keep files under ~200 lines; hard separation of `views/desktop/` vs `views/mobile/` and `core/` vs UI.
- Pin `react-konva` to `19.2.x` while running Next.js 15 App Router.
- Never print or commit `.env.local` or any secret values, and never send secrets to `opencode-worker`.
