# KittyBooth — Master Plan & Architecture Spec (v1 Final)

- **Brand & Mascot:** **KittyBooth** — warm cream/pastel aesthetic + strawberry/peach & butter accents (joyful 3D Bento Landing, calm light-cream Studio Capture/Editor), original multi-expression SVG cat mascot (`KittyMascot`).
- **Export Naming Convention:** `KittyBooth_YYYYMMDD_HHmmss.png` (images) and `KittyBooth_YYYYMMDD_HHmmss.mp4` (behind-the-scenes / live video — prefer native `video/mp4` via `MediaRecorder`, cleanly fall back to real `.webm` when browser lacks native MP4 support).
- **v1 Scope & Locale Boundary:** 100% Vietnamese UI in v1 (keep `frames.visible_locales` column in DB for v2). No Pro payment / user accounts in v1 (`is_pro` column reserved for v2 alongside Flutter app & FCM Push).
- **Admin Auth (v1):** Google OAuth restricted to `ADMIN_ALLOWED_EMAILS` env allowlist + signed HTTP-only session cookie via `/api/v1/admin/auth/{login,callback,logout,me}` protecting `/admin` and admin APIs (no `users` table in v1).

## 1. Tech Stack (Locked)
- **Framework:** Next.js (App Router), TypeScript (strict), Tailwind CSS
- **Hosting:** Vercel
- **Database:** Neon (Serverless PostgreSQL) + Drizzle ORM
- **Storage & CDN:** Cloudflare R2 (raw PNG frames, 480px WebP thumbnails, `stickers/` PNG/SVG assets, and `temp/` folder with a **24-hour Lifecycle Rule** for QR downloads; CORS enabled)
- **Local Gallery Storage:** IndexedDB (stores captured photos/videos locally on user's browser for "Ảnh đã chụp" — zero R2 cost, full privacy)
- **State & Validation:** Zustand (studio state), Zod (API & slot JSON validation)
- **Canvas, Camera, Filter & Video:**
  - HTML5 Canvas API (2-layer tilted-slot renderer + 2x/3x HD export + 9:16 Story export)
  - WebGL Shaders (Level-1 Beauty: Soft Skin Smooth + Brighten + Rosy Tone 0–100% at 60fps; 12–15 TikTok-style color filters)
  - `MediaRecorder API` (behind-the-scenes pose video & Live Photobooth 4-slot clip)
  - `Web Share API` (direct iOS Photos save & Zalo/Story/Messenger sharing)
  - Konva.js / `react-konva` (Admin Visual Slot Editor)
- **UI & Animation (User Studio — Library-First, Zero Default Look):** Always use proven external UI & animation libraries rather than hand-rolling interactive widgets from scratch: headless primitives (Radix UI / Ark UI / Base UI), Vaul (mobile bottom sheets), Sonner (`unstyled`/`toast.custom` toast queue), `motion`, plus selective Motion Primitives / React Bits components for Landing, Print Reveal & frame gallery. **Strip all default template styling & built-in icons**—apply 100% bespoke KittyBooth cartoon visual skin matching `DESIGN_REFERENCE.md` (warm cream/pastel, 3D bottom-lip shadows, bold `Nunito`, custom cat SVG icons) via CSS tokens in `globals.css`.
- **Admin Dashboard UI:** Library-first using Radix / Ark UI primitives + TanStack Table + React Hook Form + Zod, fully styled with KittyBooth CSS tokens and 100% custom SVG icons (zero default template look, zero `lucide-react`).
- **Icons:** **100% Custom Hand-drawn SVG** in `src/components/icons/` (strictly forbid `lucide-react`, `heroicons`, `react-icons`, and emojis).
- **Auto-Detect Tooling:** Python 3 + OpenCV (`scripts/detect_slots.py`) for alpha-channel slot & rotation detection.

## 2. AI-Friendly Folder Structure
Rule: Single responsibility per folder, max ~200 lines per file, hard separation of Desktop vs Mobile and Admin vs Studio.

```text
kittybooth/
├── AGENTS.md                         # Iron rules for AI (read first every session)
├── HANDOFF.md                        # Cross-session progress & next-step handoff
├── DECISIONS.md                      # Architecture & UI decision log (never revert silently)
├── .agents/skills/
│   └── production-ui-ux-craft/       # Copied from AI_Hub/skills/production-ui-ux-craft/
├── docs/
│   ├── ARCHITECTURE.md               # Data flow, DB schema, REST API contract (Web + Flutter)
│   ├── FRAME_ENGINE_SPEC.md          # 0..1 normalized coordinates, rotation, 2-layer Canvas
│   └── ROADMAP.md                    # Phase checklist + Definition of Done
├── scripts/
│   ├── detect_slots.py               # OpenCV alpha-channel scan -> slots JSON + rotation
│   └── upload_r2.py                  # Generate 480px WebP thumbnails + upload R2 + seed Neon
└── src/
    ├── app/
    │   ├── (studio)/                 # User-facing route group (Landing, Capture, Editor, Gallery)
    │   ├── (admin)/admin/            # Protected Admin route group (Frames, Categories, Stickers, Slot Editor)
    │   └── api/v1/                   # Versioned REST API (shared with future Flutter app)
    ├── components/
    │   ├── ui/                       # Token-customized animated UI library primitives
    │   └── icons/                    # 100% custom unique SVG icons (1 function = 1 icon) + REGISTRY.md
    ├── features/
    │   ├── studio/
    │   │   ├── core/                 # 100% Pure TS (no React/DOM UI): canvas-renderer, webgl-filters, beauty, export, indexeddb
    │   │   ├── hooks/                # Shared hooks: use-camera, use-studio-store, use-recorder, use-viewport-mode
    │   │   ├── components/           # Shared dumb UI components
    │   │   └── views/
    │   │       ├── desktop/          # Dedicated PC layout (3-column studio)
    │   │       └── mobile/           # Dedicated Mobile layout (100dvh, thumb-zone, bottom sheets)
    │   └── admin/                    # Admin tables, uploaders, Konva slot editor
    └── lib/
        ├── db/                       # Neon + Drizzle client & schema.ts
        ├── r2/                       # Cloudflare R2 S3 client & presigned upload
        └── auth/                     # Admin auth middleware
```

## 3. Database Schema (Neon PostgreSQL + Drizzle ORM)
- `categories`: `id`, `name`, `slug`, `sort_order`, `is_active`, `created_at`
- `frames`:
  - `id`, `category_id` (FK), `source_filename` (text, **UNIQUE** — enables idempotent Phase 2 R2 upload & DB upsert from `photoxinhh_frames`), `name`
  - `frame_shape` (text — maps from source `frame`, e.g. `square | bigrectangle | grid | custom`), `layout_type` (text — maps from source `layout_type`, e.g. `standard | custom_5`)
  - `image_url` (raw PNG on R2), `thumbnail_url` (480px WebP on R2)
  - `canvas_width`, `canvas_height`
  - `slots` (**JSONB**): `[{ "index": 0, "x": 0.08, "y": 0.12, "w": 0.40, "h": 0.30, "rotation": -6.5 }]`
  - `visible_locales` (JSONB, nullable)
  - `is_pro` (boolean, default `false` — reserved for v2; **no Pro payment in v1**)
  - `is_verified` (boolean, default `false`)
  - `created_at`, `updated_at`
- `stickers`: `id`, `name`, `category`, `image_url`, `is_active`, `sort_order`, `created_at`
- *Reserved for v2 (do not create in v1):* `users`, `subscriptions`, `device_tokens` (Flutter FCM).

## 4. 2-Layer Tilted-Slot Canvas Engine
1. **Normalized coordinates (`0..1`):** `x, y, w, h` are ratios of original PNG frame dimensions; `rotation` in degrees around slot center `(cx, cy)`.
2. **Mandatory draw order:**
   - Layer 1 (per slot): `ctx.save()` → translate `(cx, cy)` → `ctx.rotate(rad)` → clip rect with **2–3% bleed** → draw photo (`object-fit: cover` + user `panX, panY, zoom` + active filter) → `ctx.restore()`.
   - Layer 2 (top): Draw transparent PNG frame overlay at `(0, 0, canvasW, canvasH)` (plus Basic Frame pastel background fill underneath when Basic color picker is active).
   - Layer 3 (decorations): Render Date Stamp, Vietnamese `Aa` text layers, and draggable Sticker layers.

## 5. Capture Flow & Complete v1 Feature Set
- **Landing Page:** KittyBooth pastel intro with cat mascot, featured frames carousel, primary CTA **"Vào chụp ngay"**, secondary **"Ảnh đã chụp"** (IndexedDB Gallery), and direct click on any frame (e.g., Idol frame) to launch Flow B.
- **2 Parallel Capture Flows:**
  - *Flow A (Shoot First → Pick Frame Later):* Select layout (`1x4`, `2x2`, `2x3`...) or upload photos → continuous auto-shoot (supports **Shoot Extra & Pick**, e.g., shoot 6–8, pick best 4) → choose frame & **assign/swap which photo goes into which slot**.
  - *Flow B (Pick Frame First → Shoot Immediately):* Select frame from Landing/Gallery → enter Capture Screen with **Ghost Overlay** (semi-transparent Idol frame overlay for pose alignment) → still allows swapping slots & full editing afterward.
- **Capture Screen & Expandable Right Vertical Toolbar (with text labels):**
  - Cute cat mascot **Permission Pre-prompt** for Camera & Photo Library.
  - **Mix Mode:** Within any multi-slot strip, mix live camera captures with uploaded photos from gallery per individual slot (`+` button).
  - Toolbar controls: **Flip Camera**, **Screen Fill Light (glow border) + Warm/Cool Tone Slider**, **Leveler** (horizon guide with iOS `DeviceOrientation` permission prompt), **3x3 Grid**, **Timer (3s/5s/10s)**, **Mirror Toggle**, **Level-1 WebGL Beauty** (Soft Skin Smooth + Brighten + Rosy Tone, 0–100%), **Behind-the-Scenes Video / Live Photobooth** (`MediaRecorder` toggle), **Pose Guide** (faint outline suggestions for solo/couple/group), **Filters**, **Settings**.
  - **Real Photobooth Feedback:** Countdown beep-beep-shutter sound (with mute toggle), subtle screen flash, and live bottom thumbnail strip with per-shot retake.
- **Studio Editor:**
  - **Frame Search & Category Filter Chips**.
  - **Basic Frame Color Picker:** Pastel/solid/pattern background color picker for the `Basic` frame category without duplicating PNG files.
  - **Slot Assignment & Swapping** + pan/zoom inside tilted slots.
  - **12–15 TikTok-Style WebGL Filters** (Pastel Peach, Milk Tea, Fuji Film, Vintage 90s, Cool Tone, Rosy Glow, B&W...) with intensity slider 0–100%.
  - **Vietnamese Text (`Aa`):** 8–10 Vietnamese-ready Google Fonts (*Be Vietnam Pro, Quicksand, Dancing Script, Pacifico, Patrick Hand, Playfair Display, VT323, Bangers*).
  - **Draggable Cute Stickers:** Drag, pinch/scale, rotate, **Snap Alignment Guides**, and drag-to-trash deletion (managed via Admin `stickers` table).
  - **Date Stamp:** Toggleable film-style date stamp (`DD.MM.YYYY`) on frame edge.
- **Print Reveal, Export, Sharing & Local Gallery:**
  - **Print Reveal Animation:** Photo strip slides smoothly out of a virtual photobooth slot.
  - **Standard Export:** Save HD photo/video named `KittyBooth_YYYYMMDD_HHmmss.png` / `.mp4` (prefer native `video/mp4`; cleanly fall back to `.webm` if browser lacks MP4 support).
  - **Story Export (9:16):** 1-tap export placing the strip centered on a pastel or soft-blurred background with subtle drop shadow and small KittyBooth logo for Instagram/TikTok/Zalo Stories.
  - **Quick Share (`Web Share API`):** Direct native share sheet (saves straight to iOS Photos or shares to Zalo/Story).
  - **QR Code Download (PC/iPad):** Uploads temp copy to R2 `temp/` (auto-deleted after 24h via Lifecycle Rule) and displays QR code for phone scan.
  - **My Gallery ("Ảnh đã chụp" — IndexedDB):** Auto-saves local copy on user's browser for viewing, re-downloading, sharing, or deleting.

## 6. Agent Skills & MCP Suite for Antigravity
- **Mandatory Internal Skill:** `production-ui-ux-craft` (copy from `AI_Hub/skills/production-ui-ux-craft/` into `.agents/skills/production-ui-ux-craft/`).
- **UI/UX & Design System:** `UI/UX Pro Max` (`uipro init --ai antigravity`), `Impeccable` (`/impeccable`), Anthropic `frontend-design`.
- **Animation:** `Emil Kowalski Design Engineering` (`/emil-design-eng`).
- **Admin Dashboard:** Headless Radix primitives + TanStack Table + React Hook Form + Zod styled cleanly with KittyBooth CSS tokens (no default template UI look, zero `lucide-react`).
- **Audit & Session Continuity:** Vercel `web-design-guidelines`, `/handoff` (Matt Pocock), `/project-memory`.

## 7. 7-Phase Implementation Roadmap
- **Phase 1 — Foundation & Tooling:** Init Next.js + Tailwind + Neon (Drizzle) + R2 (CORS + 24h Lifecycle Rule on `temp/`) + `AGENTS.md`, `HANDOFF.md`, `DECISIONS.md`, `docs/`, design tokens, animated UI kit, `src/components/icons/`, and `production-ui-ux-craft` skill.
- **Phase 2 — Frame & Sticker Automation:** Run `scripts/detect_slots.py`, generate 480px WebP thumbnails, upload frames + starter stickers to R2, seed Neon.
- **Phase 3 — Admin Dashboard & Slot Editor:** Build `/admin` (Frames, Categories, Stickers CRUD; filter `is_verified = false`; Konva Visual Slot Editor).
- **Phase 4 — Capture Engine & Mobile Capture UI:** Build 2 capture flows (Shoot Extra + Idol Ghost Overlay), cat Pre-prompt, Mix Mode (camera + upload per slot), expandable right toolbar (Flip, Fill Light + Tone, Leveler, Grid, Timer, Mirror, WebGL Level-1 Beauty, Pose Guide, MediaRecorder video, audio/flash).
- **Phase 5 — Studio Editor (Mobile):** Build Frame Search + Category Chips, Basic Frame Color Picker, slot swap + tilted pan/zoom, 12–15 TikTok WebGL filters, Vietnamese `Aa` fonts, draggable Stickers (Snap Guides + trash), Date Stamp.
- **Phase 6 — Print Reveal, Export, Story 9:16, QR, IndexedDB Gallery & Landing Page:** Build Print Reveal animation, `KittyBooth_YYYYMMDD_HHmmss` export, Story 9:16 export, `Web Share API`, 24h R2 QR code, IndexedDB Gallery, and Landing Page.
- **Phase 7 — Desktop View & Production Deploy:** Build `views/desktop/` reusing 100% `core/` & `hooks/`, run full `production-ui-ux-craft` pre-ship audit on PC/iOS/Android, deploy to Vercel.
