# HANDOFF.md — KittyBooth Session Handoff

## Current Status
- **100% Offline Local Fonts Migration Complete (2026-12-23):**
  - Replaced all 33 `next/font/google` calls (`src/app/layout.tsx` + `src/app/(studio)/studio/layout.tsx`) with `next/font/local` backed by 54 Latin+Vietnamese subset `.woff2` files (`1.61 MB` total) stored in `src/app/fonts/`.
  - Verified zero remaining `next/font/google` / `fonts.googleapis.com` references and confirmed full clean build (`rm -rf .next && npm run typecheck && npm run lint && npm run build`) succeeds **100% offline** in `12.5s`.
- **Pre-Deploy QA 10-Bug Fix Pass Complete (2026-12-23):**
  - Fixed all 4 P1 bugs & 6 P2 bugs from `QA_REPORT_FINAL.md` and verified 10/10 PASS on live Chrome (`390×844` & `1440×900`), `npm run typecheck` (0 errors), `npm run lint` (0 warnings/errors), and unit tests (`export-phase6.test.ts` PASS):
    - **P1-01:** Compacted mobile Landing navbar (`LandingNavbar.tsx`) so logo + `Góp khung` + Gallery (`aria-label`) + `Vào chụp` fit cleanly inside `390px` (`right <= 370px`, `scrollWidth = 390`).
    - **P1-02:** Added mobile footer bottom clearance (`pb-24 sm:pb-12` in `LandingFaqFooter.tsx`) so `FloatingFeedbackPill` sits `36px` below footer links with zero overlap.
    - **P1-03:** Added IndexedDB Studio draft autosave/restore (`src/features/studio/core/studio-draft-db.ts`, `src/features/studio/hooks/useStudioDraftPersistence.ts`, wired in `StudioViewportHost.tsx` & `usePrintBake.ts`) + `beforeunload` warning for unprinted batches and one-tap `"Bỏ nháp"` action.
    - **P1-04:** Separated mobile sticker/text hit-zones (`EditorStageOverlay.tsx`): `52×52px` minimum drag box, moved delete `×` to `-top-5 -left-5` and transform `⤢` to `-right-5 -bottom-5` with outward-only `::after` hit expansion so center drag moves cleanly without accidental resize/rotate.
    - **P2-01..P2-10:** Synced Landing copy (`240 khung ảnh`, `32 phông chữ`, `48 nhãn dán SVG`), added client PNG magic-bytes + `img.onerror` validation with inline alert in `ContributeFrameDialog.tsx`, added `data-scroll-behavior="smooth"` on `<html>` (`src/app/layout.tsx`), differentiated Story filename (`_story.png` via `toStoryFilename` in `studio-types.ts`/`useExportFlow.ts`), added `x/60` character counters on mobile & desktop text panels, and moved mobile toasts to `bottom-center` (`KittyToast.tsx`) with concise HD/Story titles so Gallery Detail headers/close buttons are never obstructed.
- **Community Contributions, Local Custom Frames & UX Polish Complete (2026-12-23):**
  - Added `frame_submissions` table on live Neon PostgreSQL + public `POST /api/v1/frame-submissions` (10MB PNG magic-bytes validated, IP rate-limited, uploaded to R2 `submissions/`) + Admin `GET/PATCH/DELETE /api/v1/admin/submissions` & `/admin?tab=submissions` (**Khung đóng góp** tab with one-click Approve → Slot Editor).
  - Added **Góp ý kiến** (`mailto:trungkien24072005@gmail.com`) and **Đóng góp khung** modal (`ContributeFrameDialog.tsx`) with nested **Hướng dẫn kích thước** popup (`FrameSizeGuideDialog.tsx`) in Landing footer and Studio Frame Picker.
  - Added private local **Khung riêng (.PNG)** native `+` grid item (`CustomFrameTileButton.tsx` + `custom-frame-loader.ts` auto-detecting transparent slots on client Canvas 2D), 32 Vietnamese Google Fonts, 48 live R2/Neon stickers, slot rotation (PC slider + Mobile 2-finger pinch/rotate), infinite scroll frame grids, and non-duplicating Editor slot reconciliation with "+ Chụp thêm ảnh".
- **Desktop Capture Decor & Nyan-Style Overlays Polish Complete (2026-12-23):**
  - Added NyanEnglish-inspired handcrafted decor for Desktop Studio (`src/features/studio/views/desktop/DesktopBoothDecor.tsx`): pastel fairy-light garland under the header, subtle outer-margin clouds/sparkles/paw prints (auto-hidden when Fill Light is active), Two-Tone Illustrated Photo Strip tray with peeking `KittyMascot` & cat-ear shot progress garland, toolbar pill dock, and cat-ear primary shutter button.
  - Upgraded overlays to Nyan stationery aesthetic (`KittyDialog.tsx` Two-Tone Sky Illustrated mode for Frame Picker, `DesktopCapturePanels.tsx` Two-Tone Peach Beauty panel, `BoothHeaderPopovers.tsx` compact mini-cat header popovers with circular close buttons).
  - Verified with `npm run typecheck` (0 errors) and live Chrome `1440×900` visual check across main studio, Frame Picker modal, Beauty side panel, and Settings popover (0 overflow, 0 app console errors).
- **All 6 Review Rounds PASS 100% — Pre-Deploy Release Complete (2026-12-23):**
  - Round 6 (Poses DB/R2 + `/admin` Tab "Quản lý Pose" + PiP Pose Reference Card & Zoom Lightbox on PC/Mobile) **PASS**.
  - Round 5 (Gallery Header sync, 1×4 card proportions, 2-col GalleryDetailDialog + `/admin` link audit) **PASS (4/4)**.
  - Round 4 (Cat UI SFX + Print Reveal / Story 9:16 left column / QR copy) **PASS (6/6)**.
  - Cleaned up `scripts/dump-nyan-cdp.mjs` and removed unused `playwright-core` from `package.json`.
  - Created `poses` table + `poses_active_category_sort_idx` index on live Neon PostgreSQL (applied directly via `@neondatabase/serverless` to avoid `drizzle-kit 0.30.6` PostgreSQL 18 bogus `DROP CONSTRAINT ..._not_null` bug).
  - Verified full release gate: `46/46` unit tests PASS, `npm run typecheck` (0 errors), `npm run lint` (0 warnings/errors), `npm run build` (0 errors).
  - Committed and pushed to `origin main`, ready for Vercel deploy.
- **Master Plan:** `KITTYBOOTH_PLAN.md`
- **Design & Motion Spec:** `DESIGN_REFERENCE.md`
- **Locked Decisions:** `DECISIONS.md`
- **Architecture / Spec Docs:** `docs/ARCHITECTURE.md`, `docs/FRAME_ENGINE_SPEC.md`, `docs/ROADMAP.md`
- **Custom UX Skill:** `.agents/skills/production-ui-ux-craft/`
- **Live Data, Auth & Storage Verified:**
  - **Neon PostgreSQL (LIVE):** `7` active `categories`, `249` `frames` (`is_pro = false`, `249/249` normalized `slots`), `48` bespoke SVG `stickers` (9 categories), `52` visually-verified VN/KR WebP `poses` (`10` solo, `14` couple, `22` group, `6` idol), plus `frame_submissions` moderation table.
  - **Cloudflare R2 (LIVE):** `514` catalog assets + live `temp/<uuid>.png` QR uploads verified (`200 OK`, `image/png`, `Content-Disposition: inline; filename="KittyBooth_YYYYMMDD_HHmmss.png"`).
  - **Admin Auth (LIVE):** Google OAuth allowlist login verified end-to-end on Chrome (`/admin` & `/api/v1/admin/*`).
  - **Full End-to-End Desktop & Mobile Studio Flow (LIVE):** Redesigned `/` Landing → `/studio?frameId=<id>` (3-column fullwidth Desktop `1440×900` & Mobile `390×844`) → Editor → Print Reveal + HD PNG + Story 9:16 + 24h QR + `/gallery` (IndexedDB).

## Completed in This Session (Landing Redesign + Phase 7 Desktop Studio — 2026-12-22)
1. **Full-Bleed NyanEnglish-Inspired Landing Page Redesign (`src/features/studio/components/landing/`):**
   - Audited public `https://nyanenglish.com/` live on Chrome (`1440×900` & `390×844`) and adapted its full-bleed rhythm & visual hierarchy into 100% KittyBooth pastel warm cream / strawberry / butter identity:
   - `LandingNavbar.tsx`: Fixed top bar morphing smoothly into a floating cream pill (`rounded-full`, `backdrop-blur`) on scroll (`y > 28`).
   - `LandingHeroSection.tsx`: Full-bleed pastel sunrise sky (`min-h-[84dvh]`) with layered bottom clouds, paw-print trail accent, oversized interactive `KittyMascot`, floating tilted photobooth strips, and crisp pill CTAs.
   - `LandingModesBento.tsx`: 2×2 rich tinted Bento cards (`"Vào chụp luôn."`) with 3D `6px` bottom-lip shadows, peeking `KittyMascot` corners, and direct category deep-scroll into `#kho-khung` (single source of truth `selectedCategorySlug` & `galleryCount` lifted to `LandingPage.tsx`).
   - `LandingShowcaseBento.tsx`: 2×2 tilted white mini-UI mockup showcase cards (`"KittyBooth có gì."`) demonstrating 14 Korean Filters, Mix Mode, Vietnamese Fonts & Stickers, and HD/Story/QR Print Reveal.
   - `LandingFeaturedFrames.tsx` & `LandingFaqFooter.tsx`: Live Neon/R2 Featured Frames (`max-w-6xl`), warm butter FAQ Accordion (`22px` cards), Final Conversion CTA, and Giant Two-Tone `kittybooth` Wordmark Footer.
   - Wrapped base rules (`html`, `body`, `h1..h4`, `p`) in `@layer base` in `src/app/globals.css` so Tailwind v4 utility text colors on dark/colored Bento cards render cleanly with high contrast.
   - Added 3 custom SVG icons (`FaqPlusIcon`, `ArrowRightPillIcon`, `PawTrailDecorIcon`) registered in `src/components/icons/REGISTRY.md`.
2. **Dedicated Fullwidth 3-Column Desktop Studio (`src/features/studio/views/desktop/`):**
   - Removed the temporary `DesktopCapturePreview.tsx` 390px phone mockup wrapper and wired `DesktopStudioShell` into `StudioViewportHost.tsx` (`DESKTOP_MIN_WIDTH = 1024`).
   - **Desktop Capture (`DesktopCaptureView.tsx`, `DesktopCaptureTopBar.tsx`, `DesktopCaptureLeftPanel.tsx`, `DesktopCaptureControlBar.tsx`, `DesktopCaptureRightStrip.tsx`):** Fullwidth `h-dvh w-full` 3-column layout (`304px` Left Layout/Frame + Ghost + WebGL Beauty panel | `flex-1` Large CameraViewfinder + bottom control bar | `300px` Right Mix Mode filmstrip & `"Chỉnh sửa"` CTA), guarded keyboard shortcuts (`Space` capture outside interactive controls/dialogs/countdown, `Esc` cancel countdown), and full Error+Retry / Loading Skeleton / Empty states.
   - **Desktop Editor & Export (`DesktopEditorView.tsx`, `DesktopEditorTopBar.tsx`, `DesktopEditorFrameFilterPanels.tsx`, `DesktopEditorDecorPanels.tsx`, `DesktopExportDialog.tsx`):** Fullwidth `h-dvh w-full` 3-column layout (`356px` permanent 6-tab tool sidebar | `flex-1` full-height `EditorLiveStage` | `276px` HD Print Inspector), wide 2-column `DesktopExportDialog` reusing 100% `usePrintBake`, `useExportFlow`, `PrintRevealStage`, `StoryExportPanel`, and nested `QrTransferDialog`, plus IME-safe `Esc` shortcut.
3. **Verification & Independent Review (`gemini-4-neon-high`):**
   - Unit tests (`npx tsx --test src/features/studio/core/__tests__/capture-core.test.ts src/features/studio/core/__tests__/editor-core.test.ts src/features/studio/core/__tests__/export-phase6.test.ts`): `22/22 PASS`.
   - Static checks: `npm run typecheck` (0 errors), `npm run lint` (0 warnings, 0 errors), `npm run build` (`10/10` pages clean: `/` `16 kB`, `/gallery` `1.53 kB`, `/studio` `2.94 kB`), `git diff --check` clean.
   - Live Chrome Visual & Functional QA (`Desktop 1440×900` & `Mobile 390×844` against live Neon DB + R2): verified Hero, morphing pill Navbar, crisp cream H3 contrast on all 8 colored Bento cards, live Idol filtering, fullwidth 3-column Capture (`304 + 836 + 300 = 1440px`, frame thumbnails fixed `124×180.5px`), Mix Mode upload, fullwidth 3-column Editor (`356 + 808 + 276 = 1440px`, 0 CORS taint), wide 2-column `DesktopExportDialog` + live `POST /api/v1/exports/temp` `200 OK` + nested QR `z-index: 70`, and Mobile `390×844` regression (`0px` overflow, `0` console errors, `0` failed requests).
   - Independent Review (`gemini-4-neon-high`, read-only headless passes): caught 5 blockers (`Space` shortcut focus/requesting guard, `Esc` IME/input guard, `w-screen` vs `scrollbar-gutter` overflow, missing Error/Loading/Empty states in Desktop panels, Landing category re-click state sync) — all 5 fixed and verified with final verdict **`APPROVE` (0 blockers)**.

## Current Blockers / Notes for Next Session
- **Production Deploy (Remaining item in Phase 7):** Commit & push Phase 7 code, configure production environment variables on Vercel, add production Vercel domain to Cloudflare R2 CORS, verify R2 24h Lifecycle Rule on `temp/`, and run post-deploy smoke test on production URL + physical iOS/Android Web Share check.

## Known Constraints
- Never install or import `lucide-react`, `heroicons`, `react-icons`, or use emojis as UI icons; register every custom SVG icon in `src/components/icons/REGISTRY.md`.
- Never ship default/template library UI styling; keep files under ~200 lines; hard separation of `views/desktop/` vs `views/mobile/` and `core/` vs UI.
- Pin `react-konva` to `19.2.x` while running Next.js 15 App Router.
- Never print or commit `.env.local` or any secret values, and never send secrets to `opencode-worker`.
