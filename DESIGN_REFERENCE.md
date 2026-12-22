# KittyBooth — Design System & Motion Reference (Synthesized from 20-Page CDP Audit)

**Nguồn đo đạc:** Quét tự động qua Playwright CDP (`scripts/dump-nyan-cdp.mjs` → `nyan_dump/`, đã ẩn khỏi git) trên **20 trang thực tế** của `nyanenglish.com` ngày 23/12/2026:
`/`, `/luyen-tap`, `/roadmap`, `/pricing`, `/connect`, `/luyen-noi`, `/login`, `/vocab`, `/skills`, `/learn/toeic`, `/learn/ielts`, `/luyen-kem`, `/hoc-vua-suc`, `/tu-vung`, `/vocab/grammar`, `/exams`, `/exams/toeic`, `/kiem-tra-dau-vao-ielts`, `/progress`, `/leaderboard`.

**Thống kê dữ liệu trích xuất:** `552` biến `:root` CSS variables · `340` `@keyframes` · `429` rules `:hover` / `:active` · `20` full-page screenshots & rendered HTML.

> **Nguyên tắc sử dụng:** Chỉ tham khảo hệ thống Design Tokens, kiến trúc bố cục, cơ chế chuyển động (`@keyframes` / easing / micro-interactions), quy chuẩn icon và con trỏ chuột. **Tuyệt đối không** sao chép nội dung chữ, hình minh họa, path SVG nhân vật hay tài sản gốc.

---

## 1. Visual Philosophy & Anti-Slop Principles

1. **Tỷ lệ khoảng thở giấy kem (70–80%) vs khối màu có chủ đích:**
   - Nền trang mặc định luôn là giấy kem ấm (`rgb(255, 250, 240)` / `#FFFAF0` trên Marketing, `#F6F4EE` trong App), mực chữ hữu cơ đậm (`rgb(43, 51, 24)` — không bao giờ dùng `#000` đen gắt).
   - Chỉ đặt màu bão hòa lên các điểm nhấn chính: Sky Hero, khối Bento hành động, pill CTA, thanh tiến độ và badge trạng thái.
2. **Chất thủ công 3D bấm "đã tay" (Tactile Stamp & Lip System):**
   - Không rải bóng xám mờ đồng loạt kiểu SaaS template. Dùng phân tầng bóng rõ ràng:
     - Card phẳng thông thường: `--shadow-card` mềm + 1px đáy.
     - Thẻ nổi / Polaroid minh họa: `--shadow-sticker` cứng không blur (`6px 6px 0` / `11px 11px 0`).
     - Nút CTA / Tab active: `--shadow-stamp` bóng đáy cứng `0 3px 0`–`0 4px 0`, nhấn xuống lún `translateY(2px)`.
     - Bento Card lớn: bóng đáy cứng `0 6px 0` + lớp ánh sáng góc trên trái (`radial-gradient`), hover nâng `-4px` và giãn bóng lên `10px`.
3. **Một linh vật phẳng không viền đen xuyên suốt hệ sinh thái:**
   - Không viền đen thô (`stroke: none` ở thân chính) nên linh vật đặt lên nền trời xanh, đào, vàng bơ hay kem đều hòa quyện.
   - Khuôn mặt đặt cao (~25% từ đỉnh), mắt cách rộng, chừa phần thân dưới mũm mĩm; cùng 1 phom thân thay đổi đạo cụ theo từng chức năng.

---

## 2. Measured Design Tokens & KittyBooth Mapping

### A. Surface, Ink & Accent Tokens
| Vai trò | Measured Reference (`nyan_dump/`) | KittyBooth Token (`src/app/globals.css`) |
| --- | --- | --- |
| Nền trang chủ / giấy ấm | `#fffaf0` (`rgb(255, 250, 240)`) | `--kb-paper: #faf6ee` |
| Nền phụ / grid | `--color-paper-grid` | `--kb-paper-grid: #f2eadc` |
| Nền trung tính Studio | `#f6f4ee` | `--kb-surface-studio: #f5f1e8` |
| Bề mặt card sáng | `--surface-raised: #fff` | `--kb-surface-card: #fffdf9` |
| Chữ chính (mực hữu cơ) | `rgb(43, 51, 24)` (`#2b3318`) | `--kb-ink: #372a26` / `--kb-ink-deep: #2b211e` |
| Chữ phụ | `--color-ink-soft` | `--kb-ink-soft: #74645d` |
| Primary / Brand CTA | `--color-fire` (`#7b6fd6` / `#efa53a`) | `--kb-strawberry: #ee6c7f` / `-deep: #c94d61` |
| Secondary / Butter Highlight | `--color-premium: #e9a52a` | `--kb-butter: #f7ce5b` / `-deep: #d4a12a` |
| Bento Vivid Surfaces | Glazed Peach, Butter, Mint, Lavender | `--kb-bento-peach`, `--kb-bento-butter`, `--kb-bento-mint`, `--kb-bento-lavender` |
| Sky Hero Canvas | Sky Blue → Pale Sky → Warm Cream | `--kb-sky-hero-top: #bce3ff` → `-mid: #dff2ff` → `-low: #fff4e6` |
| Semantic States | `--color-correct: #16a34a`, `--color-wrong: #e11d48` | `--kb-success: #2f8f5b`, `--kb-danger: #d9465b`, `--kb-warning: #c97e16` |

### B. Typography Scale (Measured across 20 Pages vs KittyBooth)
- **Measured on Reference:**
  - Hero Display (`/` / `/luyen-noi` / `/luyen-kem`): `56px–84px`, `weight: 800–900`, `line-height: 1.0–1.25`.
  - Section H2 (`/luyen-tap` / `/roadmap` / `/exams`): `36px–56px`, `weight: 800–900`.
  - App Header H1 (`/skills` / `/learn/toeic`): `18px/18px`, `weight: 700`.
  - Body mặc định: `16px/24px`, `weight: 600–700` (chữ body đậm giúp giao diện tròn trịa, ấm áp và dễ đọc hơn hẳn weight `400`).
- **KittyBooth Typography Lock (Vietnamese-First):**
  - Display / Headings / CTAs / Wordmark: **`Baloo 2`** (`500–800`, 100% dấu tiếng Việt gốc, tròn đầy và dễ thương hơn Nunito).
  - UI Body / Controls / Toolbars: **`Plus Jakarta Sans`** (chính chủ Fontshare, `500–800`, 100% dấu tiếng Việt gốc).

### C. Radii & Elevation Tokens (Measured Verbatim)
| Token | Measured Value | KittyBooth Usage |
| --- | --- | --- |
| `--radius-sm` | `6px` | Badge nhỏ, focus ring |
| `--radius-control` | `12px` | Nút phụ, input, chip cài đặt (`--kb-radius-control: 14px`) |
| `--radius-card` | `20px` | Card nội dung, modal (`--kb-radius-card: 22px`) |
| Bento / Hero Card | `28px` | Khối Bento trang chủ, khung gương camera (`--kb-radius-bento: 28px`) |
| `--radius-pill` | `999px` | Navbar nổi, nút chụp, filter chips |
| `--shadow-card` | `0 18px 38px -30px rgba(31,40,15,.45), 0 1px 0 rgba(31,40,15,.06)` | `--kb-shadow-soft` |
| `--shadow-stamp` | `0 3px 0 rgba(31,40,15,.18), 0 12px 24px -18px rgba(31,40,15,.45)` | `--kb-shadow-stamp` |
| `--shadow-sticker` | `6px 6px 0 rgba(31,40,15,.13)` | Thẻ Polaroid nghiêng ở Showcase & Hero |
| `--shadow-sheet` | `0 -16px 40px -20px rgba(31,40,15,.35)` | Bottom sheet `Vaul` trên Mobile |

---

## 3. Motion & Micro-Interaction System (Extracted from 340 `@keyframes` & 429 `:hover` Rules)

### A. Core Easing Curves
| Nhóm chuyển động | Easing | Thời lượng |
| --- | --- | --- |
| Bouncy spring / overshoot (mascot, sticker snap, print) | `cubic-bezier(0.34, 1.56, 0.64, 1)` | `350–450ms` |
| Mèo ló đầu / peek | `cubic-bezier(0.3, 1.3, 0.5, 1)` | `500ms` |
| Deceleration mượt (drawer, navbar morph) | `cubic-bezier(0.22, 1, 0.36, 1)` | `220–300ms` |
| Snappy UI (button press, hover lift, icon wiggle) | `cubic-bezier(0.4, 0, 0.2, 1)` | `150–220ms` |

### B. Signature Keyframes & Hover Recipes
1. **Bầu trời mây trôi liên tục & cánh hoa rơi (Sky Atmosphere):**
   - `cloud-drift`: Mây đáy phẳng nhiều kích cỡ trôi xuyên ngang toàn bộ khung trời (`translate3d(-220px,0,0) → translate3d(calc(100vw + 220px),0,0)` `linear infinite` với `animation-delay` âm để phân bổ đều từ giây 0).
   - `petal-fall`: Hạt/cánh hoa nhỏ rơi chéo kết hợp xoay nhẹ (`opacity: 0 → 1 → 0`, `rotate(0deg → 260–420deg)`).
2. **Linh vật Mèo (Idle & Interactive):**
   - `ear-twitch` (`5.5s infinite`, tai phải trễ `0.35s`): `0%, 70%, 100%: 0deg` → `78%: -7deg` → `86%: +4.5deg` → `93%: 0deg`.
   - `eyes-open` / `eyes-closed` (`6s linear infinite`): Chớp mắt tự nhiên ở mốc `45%` và `95%`.
   - `mascot-bob` (`3.2s ease-in-out infinite`): Nhún nhẹ `-5px`; khi hover card cha chạy `mascot-hop` (`-10px`).
   - **Performance Smart Rule (đo từ `.offers-grid`):** Dừng animation nền của mascot trong lưới card khi không hover để tiết kiệm GPU và giữ trang tĩnh mắt.
3. **Bộ Icon Duotone Gắn Tai Mèo (`.ni-icon`):**
   - `.group:hover .ni-icon { transform: translateY(-1.5px); }`
   - `.group:hover .ni-ears { animation: ni-ear-wiggle 0.55s ease-in-out; }` (`0% → -7deg → +5deg → 0%`).
   - `.group:hover .ni-eyes-open { opacity: 0; }` + `.group:hover .ni-eyes-happy { opacity: 1; }` (đổi mắt chấm sang mắt cười `^ ^`).
4. **Overlays (Modals, Sheets, Toasts):**
   - Backdrop: `modal-overlay-in` (`opacity 0 → 1`, `180ms ease-out`).
   - Modal card: `modal-card-in` (`translateY(16px) scale(0.97) → 0, 1`, `220ms ease-out`).
   - Bottom sheet: `slide-over-in-y` (`translateY(100%) → 0`, `300ms ease-out`).
   - Toast: `toast-slide-bottom-in` (`opacity 0, translateY(100%) → 1, 0`).
5. **Reduced Motion:** Toàn bộ animation & transition tắt gọn trong `@media (prefers-reduced-motion: reduce)`.

---

## 4. Layout Patterns Across 20 Audited Pages → KittyBooth Mapping

| Pattern đo được trên 20 trang | Áp dụng cho KittyBooth |
| --- | --- |
| **Floating Morphing Pill Navbar** (`/`) | `LandingNavbar.tsx`: Trong suốt ở đầu trang, cuộn `y > 28` thu gọn thành thanh pill kem nổi (`rounded-full`, `backdrop-blur`). |
| **Full-Bleed Sky + Cloud Bank Hero** (`/`, `/login`) | `LandingHeroSection.tsx`: Nền trời xanh pastel + 10 cụm mây đáy phẳng trôi ngang + 7 cánh hoa rơi + bé mèo Mochi khổng lồ ló lên từ tầng mây kem. |
| **2×2 Glazed 3D Bento Grid** (`/`, `/luyen-tap`) | `LandingModesBento.tsx`: 4 khối màu rực có ánh glaze góc trên trái + bóng đáy `6px` + 4 bé mèo hoá trang (`countdown`, `happy`, `idol`, `print`). |
| **Tilted Polaroid Mini-UI Showcase** (`/`, `/luyen-tap`) | `LandingShowcaseBento.tsx`: 4 thẻ trắng nghiêng `±1–2°` với `--shadow-sticker` mô phỏng thật 4 tính năng cốt lõi. |
| **Dashed-Border Empty State** (`/vocab`) | `GalleryEmptyErrorStates.tsx`: Thẻ kem viền `2px dashed` + `KittyMascot` + nút 3D `"Chụp dải ảnh đầu tiên"`. |
| **3-Cat Bobbing Party + Giant Wordmark Footer** (`/`) | `LandingFaqFooter.tsx`: Hàng 3 bé mèo + bong bóng thoại `"Tạo dáng đi nào!"` + wordmark `kittybooth` khổng lồ có ngôi sao vàng thay dấu chấm chữ `i`. |
| **Hard Desktop vs Mobile Separation** (`/home`) | Tách cứng `views/desktop/` (Buồng chụp 2 vùng thoáng + Dải phim live bên phải) và `views/mobile/` (`100dvh` + `VerticalToolbar` bên lề phải + `CaptureThumbZone` dưới đáy). |

---

## 5. Custom Icon, Mascot & Retina Cursor Specification (100% KittyBooth Exclusive)

1. **Hệ thống Icon 2 tầng (Zero External Icon Libraries):**
   - **Tầng 1 (Nav, Landing, 6 Tab Editor):** 100% tự vẽ `viewBox="0 0 24 24"`, khối đặc **Duotone** dùng 4 biến `--ni-main`, `--ni-soft`, `--ni-cut`, `--ni-eye`, gắn tai mèo `.ni-ears` và mắt cười `.ni-eyes-happy` khi hover.
   - **Tầng 2 (Camera Toolbar & UI Chrome nhỏ):** Tự vẽ nét tròn `stroke-width: 2.2px`, `round` cap/join, `currentColor`.
   - Toàn bộ đăng ký bắt buộc tại `src/components/icons/REGISTRY.md`, 1 chức năng = 1 file độc lập.
2. **Linh vật Mèo Mochi Tam Thể (`KittyMascot.tsx`):**
   - Bản sắc riêng của KittyBooth (Kem-Đào Tam Thể, không viền đen, mũi tim hồng, 8 biểu cảm & đạo cụ photobooth: `idle`, `happy`, `peek`, `camera`, `countdown`, `print`, `idol`, `shy`, `sleepy`, `oops`, `offline`).
3. **Con trỏ chuột Retina Desktop (`@media (pointer: fine)` + `html[data-cursor="kitty"]`):**
   - `default` (`4 3`): Mũi tên con trỏ kem sắc nét đính kèm mặt bé mèo KittyBooth nhỏ ở góc đuôi (`32×32` & `64×64` `@2x`).
   - `pointer` (`11 4`): Bàn tay mèo tròn mũm mĩm nghiêng xéo sang trái `-22°` với đệm thịt hồng.
   - `text` (`16 16`): Con trỏ chữ `I` gắn tai mèo nhỏ.
   - `wait` (`4 3`): Mũi tên kèm sao vàng.
   - **Giữ nguyên native** `.cursor-grab`, `.cursor-grabbing`, `.cursor-move`, `.cursor-nwse-resize`, `.cursor-not-allowed` để kéo/xoay sticker trên canvas luôn chuẩn xác.
