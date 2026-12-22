# HANDOFF.md — KittyBooth Session Handoff

## Current Status
- **Active Phase:** **Phase 5 — Studio Editor (Mobile) COMPLETE** → **Ready to execute Phase 6 — Print Reveal, Export, Story 9:16, QR, IndexedDB Gallery & Landing**.
- **Master Plan:** `KITTYBOOTH_PLAN.md`
- **Design & Motion Spec:** `DESIGN_REFERENCE.md`
- **Locked Decisions:** `DECISIONS.md`
- **Architecture / Spec Docs:** `docs/ARCHITECTURE.md`, `docs/FRAME_ENGINE_SPEC.md`, `docs/ROADMAP.md`
- **Custom UX Skill:** `.agents/skills/production-ui-ux-craft/`
- **Live Data, Auth & Storage Verified:**
  - **Neon PostgreSQL (LIVE):** `7` active `categories`, `249` `frames` (`is_pro = false`, `249/249` normalized `slots`), `16` bespoke SVG `stickers`.
  - **Cloudflare R2 (LIVE):** `514` assets live with CORS verified (`http://localhost:3000`, `200 OK` on raw PNG frames, 480px WebP thumbnails & 16 SVG stickers).
  - **Admin Auth (LIVE):** Google OAuth allowlist login verified end-to-end on Chrome (`/admin` & `/api/v1/admin/*`).
  - **Studio Capture + Mobile Editor (LIVE):** `/studio` and `/studio?frameId=<id>` verified end-to-end on Chrome Mobile viewport `390×844` against live Neon DB + R2.

## Completed in This Session (Phase 5 — 2026-12-22)
1. **100% Pure Editor & 2-Layer Tilted-Slot Engine (`src/features/studio/core/` — Zero React/JSX):**
   - `editor-types.ts`: Domain models for `SlotTransform` (`panX`, `panY`, `zoom`), `BasicFrameBackground` (9 pastel presets + 5 patterns), `ColorFilterId`, 8 Vietnamese Google Fonts (`EDITOR_FONT_OPTIONS`), `TextLayer`, `StickerCatalogItem`/`StickerLayer`, `DateStampConfig` (`DD.MM.YYYY`), `SnapGuide`, and `SelectedEditorTarget`.
   - `color-filters.ts`: 14 Korean/TikTok color filter presets (*Nguyên bản, Pastel Peach, Milk Tea, Fuji Film, Vintage 90s, Cool Tone, Rosy Glow, Creamy Latte, Seoul Clean, Sakura Soft, Kodak Gold, Matcha Mist, Butter Cream, Classic B&W*) with linear `0–100%` Canvas filter + tint overlay interpolation.
   - `snap-math.ts`: Center & safe-margin Snap Alignment Guides (`computeSnapPosition`), drag-to-trash hit detection (`isPointInTrashZone`), inverse-rotated tilted-slot hit-testing (`hitTestSlotNormalized`), and rotated-axis pan delta conversion (`convertDeltaToSlotPan`).
   - `canvas-renderer.ts` & `canvas-decorations.ts`: Strict 3-Pass Canvas renderer per `docs/FRAME_ENGINE_SPEC.md` (Pass 0 Basic pastel/pattern BG + cached `source-in` offscreen tint buffer for opaque Basic PNG frames; Pass 1 tilted slot clip with `1.025` 2.5% bleed + `object-fit: cover` + pan/zoom + color filter; Pass 2 raw transparent PNG overlay; Pass 3 Date Stamp `DD.MM.YYYY`, Vietnamese `Aa` text pills, and Stickers in z-order).
   - `editor-slot-ops.ts`: Pure slot assignment reconciliation and 2-slot swap helpers.
   - `catalog-client.ts`: Added Zod-validated `fetchStudioStickers` for `GET /api/v1/stickers`.
2. **Shared State, Hooks & Self-Hosted Vietnamese Fonts:**
   - `src/app/(studio)/studio/layout.tsx`: Self-hosted 7 additional Vietnamese-subset Google Fonts via `next/font/google` (`Quicksand`, `Dancing Script`, `Pacifico`, `Patrick Hand`, `Playfair Display`, `VT323`, `Bangers`) alongside `Be Vietnam Pro` in root layout.
   - `useEditorStore.ts` (Zustand): Manages `slotAssignments`, `slotTransforms`, `basicBg`, `activeFilterId`/`filterIntensity`, `textLayers`, `stickerLayers`, `dateStamp`, `selectedTarget`, `swapSlots`, and z-order stacking.
   - `useStudioStore.ts`: Added `studioStep` (`"capture" | "editor"`) and one-time `bootstrappedFrameId` guard so Capture ↔ Editor transitions preserve all `shots`, `activeFrame`, and `recordedClip`.
   - `useStudioCatalog.ts` & `useStickerCatalog.ts`: Upgraded frame catalog with `"Tải thêm khung"` pagination across all 249 frames, `AbortController` guards in every `.then()`, unmount cleanup, and non-destructive error toasts.
   - `useEditorAssets.ts`: CORS-safe image loader for frames/shots/stickers with `frameCorsError` fallback flag, memoized `shotImagesById`, active `document.fonts.load` + `loadingdone` listener for crisp Canvas 2D Vietnamese fonts.
3. **16 Custom Tier-2 SVG Icons & Hard-Separated Mobile Studio Editor UI (`src/features/studio/views/mobile/`):**
   - Hand-drew 16 unique Tier-2 `2.2px` SVG icons in `src/components/icons/` and registered all in `src/components/icons/REGISTRY.md` (zero `lucide-react`, zero emojis).
   - Built `MobileStudioShell`, `MobileEditorView`, `EditorTopBar`, `EditorLiveStage` (ResizeObserver exact aspect fit + CORS banner), `EditorStageOverlay` (Snap Guides, Scale+Rotate corner handle, animated Drag-to-Trash zone), `useEditorStageGestures` (tilted pan, 2-finger pinch zoom, layer drag/transform, 5s Undo toast via `editor-stage-undo.ts`), `EditorToolDock` (6 thumb-zone tabs), and 6 Vaul `KittySheet` panels (`EditorFrameSheet` + `BasicColorPickerSection`, `EditorSlotsSheet`, `EditorFilterSheet`, `EditorTextSheet` + `EditorTextStyleControls`, `EditorStickerSheet`, `EditorDateStampSheet`), plus `EditorExportReadySheet` (Phase 6 handoff preview baking full-res `KittyBooth_YYYYMMDD_HHmmss.png` + BTS clip download).
   - Updated `MobileCaptureView` `"Sửa (N/M) →"` to finalize any active BTS video recording before switching smoothly into Editor.
4. **Verification & Independent Review (`gemini-4-neon-high`):**
   - Unit tests (`npx tsx --test src/features/studio/core/__tests__/capture-core.test.ts src/features/studio/core/__tests__/editor-core.test.ts`): `15/15 PASS`.
   - Static checks: `npm run typecheck` (0 errors), `npm run lint` (0 warnings, 0 errors), `npm run build` (clean, `/studio` `2.91 kB`).
   - Live Mobile Chrome `390×844` QA against live Neon DB + R2: `12/12 PASS` (0 console/hydration/CORS/4xx/5xx errors; `scrollWidth = 390`, `scrollHeight = 844`; verified Mix Mode upload, pagination `36→72/249`, Basic Frame `Hồng dâu + Trái tim` tint, Jisoo Idol 2-layer overlay, slot swap + zoom/reset, 14 filters, Vietnamese Dancing Script text, 16 R2 SVG stickers + 5s Undo, Date Stamp `22.12.2026`, full-res `880×2650px` export preview, and back-to-Capture state persistence).
   - Independent Review (`gemini-4-neon-high`): caught 6 blockers (deep-link `initialFrameId` re-bootstrap overwrite, `pointerId` leak on non-slot tap / 2nd finger, per-frame offscreen canvas allocation in Basic tinting, losing active BTS clip on Capture→Editor switch, missing `signal.aborted` in `.then()` + unmount abort, lazy Google Fonts canvas redraw) + nits; all 6 blockers & high-impact nits fixed and re-verified.

## Current Blockers / Notes for Next Session
- **Production R2 CORS & Lifecycle:** Localhost CORS (`http://localhost:3000`) is confirmed working on R2; add production Vercel domain and verify 24h Lifecycle Rule on `temp/` in Phase 7.
- **Git Repository (LIVE):** Synced on `main` at `https://github.com/kienit2407/kittybooth.git` (Phases 1–5 committed cleanly; `.env.local` ignored).

## Next Immediate Tasks (Phase 6 — Print Reveal, Export, Story 9:16, QR, IndexedDB Gallery & Landing)
1. Build pure export & storage engines in `src/features/studio/core/`: 2×/3× HD PNG export, Story 9:16 renderer (pastel/soft-blurred BG + drop shadow + KittyBooth mark), Web Share API helper, and IndexedDB local gallery (`"Ảnh đã chụp"`).
2. Add temporary QR upload route (`POST /api/v1/exports/temp`) writing to R2 `temp/<uuid>.png` (24h Lifecycle Rule) and QR modal for PC/iPad transfer.
3. Build Print Reveal animation (`motion`) wired directly from `"In ảnh →"` in Studio Editor, local IndexedDB Gallery view, and joyful 3D Bento Landing Page (`/`).

## Known Constraints
- Never install or import `lucide-react`, `heroicons`, `react-icons`, or use emojis as UI icons; register every custom SVG icon in `src/components/icons/REGISTRY.md`.
- Never ship default/template library UI styling; keep files under ~200 lines; hard separation of `views/desktop/` vs `views/mobile/` and `core/` vs UI.
- Pin `react-konva` to `19.2.x` while running Next.js 15 App Router.
- Never print or commit `.env.local` or any secret values, and never send secrets to `opencode-worker`.
