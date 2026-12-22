# HANDOFF.md — KittyBooth Session Handoff

## Current Status
- **Active Phase:** **Phase 4 — Capture Engine & Mobile Capture UI COMPLETE** → **Ready to execute Phase 5 — Studio Editor (Mobile)**.
- **Master Plan:** `KITTYBOOTH_PLAN.md`
- **Design & Motion Spec:** `DESIGN_REFERENCE.md`
- **Locked Decisions:** `DECISIONS.md`
- **Architecture / Spec Docs:** `docs/ARCHITECTURE.md`, `docs/FRAME_ENGINE_SPEC.md`, `docs/ROADMAP.md`
- **Custom UX Skill:** `.agents/skills/production-ui-ux-craft/`
- **Live Data, Auth & Storage Verified:**
  - **Neon PostgreSQL (LIVE):** `7` active `categories`, `249` `frames` (`is_pro = false`, `249/249` normalized `slots`), `16` bespoke SVG `stickers`.
  - **Cloudflare R2 (LIVE):** `514` assets live with CORS verified (`http://localhost:3000`, `200 OK` on raw PNG frames, 480px WebP thumbnails & SVG stickers).
  - **Admin Auth (LIVE):** Google OAuth allowlist login verified end-to-end on Chrome (`/admin` & `/api/v1/admin/*`).
  - **Studio Capture Route (LIVE):** `/studio` and `/studio?frameId=<id>` verified on Chrome mobile viewport `390×844` against live Neon DB + R2 + WebGL camera.

## Completed in This Session (Phase 4 — 2026-12-22)
1. **Public Frame-by-ID Endpoint (`src/app/api/v1/frames/[id]/route.ts`):**
   - Added Zod `int4` (`1..2147483647`) validated `GET /api/v1/frames/[id]` filtered by `categories.isActive = true` for deterministic `/studio?frameId=<id>` Flow B deep-linking.
2. **100% Pure Capture Engine (`src/features/studio/core/` — Zero React/JSX):**
   - `studio-types.ts`: Domain models for Flow A/B, layout presets (`1x4`, `2x2`, `2x3` + Shoot Extra 6–8 shots), discriminated `CameraStatus`, `LevelerReading`, `BeautySettings`, `CaptureToolbarSettings`, `StudioShot`, `RecordedVideoClip`, and `KittyBooth_YYYYMMDD_HHmmss.<ext>` formatter.
   - `camera-stream.ts`: `getUserMedia` manager with `facingMode` toggle, clean track teardown, multi-camera detection, and structured Vietnamese recovery errors (`NotAllowedError`, `NotFoundError`, `NotReadableError`, `NotSupportedError`).
   - `beauty-shaders.ts` & `webgl-beauty.ts`: 60fps WebGL Level-1 Beauty shader (**Mịn da dịu**, **Sáng da**, **Hồng hào** `0–100%` + GPU mirror flip) with `webglcontextlost`/`webglcontextrestored` handling and Canvas 2D fallback when WebGL is unavailable.
   - `capture-audio.ts`: Zero-asset Web Audio API synthesizer for countdown beeps & mechanical shutter click with mute support.
   - `media-recorder.ts`: `MediaRecorder` wrapper preferring native `video/mp4` (`KittyBooth_YYYYMMDD_HHmmss.mp4`) and falling back cleanly to real `.webm` when unsupported.
   - `catalog-client.ts` & `upload-photo.ts`: Zod-validated catalog API client and Mix Mode photo upload validator/loader.
3. **Shared Studio State & Hooks (`src/features/studio/hooks/`):**
   - `useStudioStore.ts` (Zustand): Flow A/B state, Shoot Extra, Mix Mode shots (`commitShot`, `removeShot`, `restoreShot`, `getFirstEmptySlotIndex`), automatic `URL.revokeObjectURL` management, beauty & toolbar settings, and recorded BTS clip state.
   - `useCameraCapture.ts`, `useCountdownTrigger.ts`, `useVideoRecording.ts`: Race-safe camera stream lifecycle (`isMountedRef` + `startSeqRef`), `visibilitychange` background pause/resume, countdown cancellation on stop/flip/unmount, flash + audio + haptics, and BTS video recording.
   - `useLeveler.ts`: `DeviceOrientationEvent` horizon guide with explicit iOS `requestPermission()` support and `denied`/`unsupported` states.
   - `useStudioCatalog.ts`: Debounced search, category filter, `AbortController` cancellation, and `?frameId=<id>` bootstrap.
4. **Bespoke Primitives, 21 Custom SVG Icons & Mobile Capture UI:**
   - Added `KittySlider` (`@radix-ui/react-slider`) and `KittySheet` (`vaul`) with 100% KittyBooth CSS token skinning.
   - Hand-drew 21 dedicated Tier-2 `2.2px` SVG icons in `src/components/icons/` and registered all in `src/components/icons/REGISTRY.md`.
   - Built hard-separated Mobile UI in `src/features/studio/views/mobile/` (`MobileCaptureView`, `CaptureTopBar`, `CameraPermissionGate`, `CameraViewfinder`, `PoseGuideOverlay`, `VerticalToolbar`, `CaptureThumbZone`, `BeautyControlSheet`, `FlowLayoutSheet`, `FramePickerSheet`, `CaptureNextStepSheet`, `StudioErrorBoundary`, `CaptureSheetsHost`, `useMobileCaptureHandlers`), plus `StudioViewportHost`, `DesktopCapturePreview`, and SSR-safe `/studio` (`StudioClientLoader` with `dynamic(..., { ssr: false })`).
   - Updated Home CTA `"Vào chụp ngay"` in `FoundationShowcase.tsx` to link directly to `/studio`.
5. **Verification & Independent Review:**
   - Unit tests (`npx tsx --test src/features/studio/core/__tests__/capture-core.test.ts`): `8/8 PASS`.
   - Static checks: `npm run typecheck` (0 errors), `npm run lint` (0 warnings, 0 errors), `npm run build` (clean).
   - Live Mobile Chrome `390×844` QA against live Neon DB + R2: `5/5 PASS` (0 console/hydration/network errors) across Pre-prompt, live WebGL camera capture, expanded vertical toolbar, Fill Light + Beauty sheet, Shoot Extra 6–8 slots, Mix Mode upload + 5s Undo toast, Flow B Idol Ghost Overlay (`Jisoo`, `/studio?frameId=168`), and Camera Permission Denied recovery screen.
   - Independent Review (`gemini-4-neon-high`): caught 6 blockers (async camera race, countdown cancellation, Mix Mode multi-upload bounds, WebGL context loss handler, `int4` + active category API guard, Desktop preview height clip); all 6 blockers + 6 nits resolved and re-verified.

## Current Blockers / Notes for Next Session
- **Production R2 CORS & Lifecycle:** Localhost CORS (`http://localhost:3000`) is confirmed working on R2; add production Vercel domain and verify 24h Lifecycle Rule on `temp/` in Phase 7.
- **Git Repository (LIVE):** Initialized on `main` and synced to `https://github.com/kienit2407/kittybooth.git` (Phases 1–4 committed cleanly; `.env.local` ignored).

## Next Immediate Tasks (Phase 5 — Studio Editor (Mobile))
1. Build pure 2-layer tilted-slot Canvas renderer (`src/features/studio/core/canvas-renderer.ts`) following `docs/FRAME_ENGINE_SPEC.md` (2.5% bleed, `object-fit: cover` + per-slot `panX/panY/zoom`, Basic Frame pastel background fill, Date Stamp `DD.MM.YYYY`, Vietnamese `Aa` text layers, Sticker layers).
2. Build 12–15 TikTok-style WebGL/Canvas color filters (`src/features/studio/core/color-filters.ts`) with intensity slider `0–100%`.
3. Build Mobile Studio Editor UI in `src/features/studio/views/mobile/` connected directly to `useStudioStore` shots/activeFrame: Frame Search & Category Chips (with pagination), Basic Frame pastel color picker, slot assignment/swapping & tilted pan/zoom, filter picker, Vietnamese `Aa` text editor (8–10 Google Fonts), draggable Stickers with Snap Alignment Guides & drag-to-trash, and Date Stamp toggle.

## Known Constraints
- Never install or import `lucide-react`, `heroicons`, `react-icons`, or use emojis as UI icons; register every custom SVG icon in `src/components/icons/REGISTRY.md`.
- Never ship default/template library UI styling; keep files under ~200 lines; hard separation of `views/desktop/` vs `views/mobile/` and `core/` vs UI.
- Pin `react-konva` to `19.2.x` while running Next.js 15 App Router.
- Never print or commit `.env.local` or any secret values, and never send secrets to `opencode-worker`.
