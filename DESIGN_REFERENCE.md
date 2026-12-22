# KittyBooth — Design & Motion Reference (Inspired by NyanEnglish)

Nguồn: `https://nyanenglish.com` — khảo sát trực tiếp bản đã đăng nhập ngày 22/12/2026 trên Chrome: `/home` (desktop `1920×873` và emulated mobile `390×844`), modal `Đổi mục tiêu`, `/learn/roadmap`, `/learn/toeic`, `/vocab`, `/vocab/grammar`, và `/skills/listening`.
Chỉ tham khảo token, bố cục, cảm giác chuyển động và kiến trúc icon; **không** sao chép chữ, minh họa, path SVG nhân vật, cursor hay mã nguồn.

**Độ tin cậy:** Số liệu màu sắc, font, spacing, border-radius, box-shadow, layout, `@keyframes` / `cubic-bezier` và cấu trúc SVG được đo trực tiếp từ **computed styles và stylesheet đang chạy**. Landing công khai (`/`) và `/pricing` chưa mở riêng trong phiên này nên không suy đoán.

---

## 1. Visual Vibe & Core Principles

- **Nền ấm dạng giấy + khối Bento nổi bật:** Nền chính kem ấm (`#f6f4ee`), kết hợp 1 card kem sáng viền mảnh và các khối Bento màu đặc (vàng nắng, xanh cobalt, xanh teal đậm, tím). Không lạm dụng viền đen dày; chất hoạt hình đến từ góc bo lớn, màu phẳng rõ ràng, **bóng đáy 3D đặc (Duolingo-style lip)** và linh vật mèo.
- **Tách vai trò Desktop vs Mobile:** Desktop dùng sidebar tối cố định bên trái (`200px`, thu gọn được còn icon rail) để gom điều hướng; Mobile ẩn hoàn toàn sidebar và chuyển sang **bottom tab bar** cố định (`65px`).
- **Tỷ lệ nhấn có kiểm soát:** Phân cấp bằng kích thước, độ đậm `Nunito Variable` (`700–800`), chất liệu bề mặt và khoảng đệm thoáng. Minh họa mèo làm điểm nhấn cảm xúc (thò đầu sau CTA, nằm trên thanh tiến độ, nút nổi góc dưới phải), không tranh chỗ với thao tác chính.
- **Hệ thống đa palette:** Root dùng thuộc tính `data-palette` (hỗ trợ 12 theme: default violet, `jade` đang bật, `warm`, `forest`, `matcha`, `terracotta`, `harbor`, `slate`, `rose`, `lilac`, `periwinkle`, `mulberry`). Khi khảo sát có thêm lớp mùa vụ `data-xmas="full"` (tuyết rơi, dây đèn dưới header) — không nên đưa vào mặc định của KittyBooth.

---

## 2. Color Tokens (Measured from Live Stylesheet)

### Bảng token `data-palette="jade"` (đang hoạt động) vs `:root` mặc định
| Vai trò | Token | Jade (Active) | `:root` Default (Violet) |
| --- | --- | --- | --- |
| Nền trang | `--color-paper` | `#f6f4ee` | `#f6f5fc` |
| Nền phụ / grid | `--color-paper-grid` | `#e9e7df` | `#eceaf7` |
| Nền trung tính sâu | `--color-paper-deep` | `#d7d4c9` | `#ddd9ef` |
| Bề mặt card sáng | `--surface-card` | `#fbfaf6` | `#ffffff` |
| Chữ chính | `--color-ink` | `#292e31` | `#2d2a40` |
| Chữ đậm nhất | `--color-ink-deep` | `#1b2023` | `#201d30` |
| Chữ phụ | `--color-ink-soft` | `#747d7d` | `#8884a3` |
| Viền card mảnh | `--color-ink-line` | `#dcddd6` | `#e1deef` |
| Nền sidebar | `--color-sidebar` | `#343c40` | `#524a96` |
| Card sâu trong sidebar | `--color-sidebar-deep` | `#242b2f` | `#3a3370` |
| Divider / hover sidebar | `--color-sidebar-soft` | `#4d575b` | `#6c64ad` |
| Chữ sidebar | `--color-sidebar-text` | `#f5f6f2` | `#f5f3ff` |
| Nhãn phụ sidebar | `--color-sidebar-muted` | `#bbc3c0` | `#b9b4d8` |
| Primary | `--color-fire` / `--brand-primary` | `#28796f` | `#7b6fd6` |
| Primary hover / bóng đáy | `--color-fire-deep` / `--brand-primary-hover` | `#1f5f58` | `#6356c4` |
| Vàng nhấn / pill active | `--color-gold` | `#d9a64d` | `#e2a6c6` |
| Đỏ lỗi / nhấn | `--color-danger` | `#c94752` | `#e0455f` |
| Xanh mint / ocean | `--color-mint` / `--color-ocean` | `#477662` / `#357a86` | `#4f947a` / `#3aa6b8` |
| Amber / Premium | `--color-nav-amber` / `--color-premium` | `#f6c453` / `#e9a52a` | `#f6c453` / `#e9a52a` |
| Semantic | `--color-correct` / `--color-wrong` / `--color-guess` | `#16a34a` / `#e11d48` / `#b45309` | giống nhau |

*(Biến thể `data-palette="warm"` trong stylesheet dùng nền `#FFFAF0`, card `#FFFEFA`, ink `#2B3318`, primary `#EFA53A` / `#D58B22`, vàng `#F4CA5C`, mint `#557C35` — gần nhất với sắc kem ấm của KittyBooth.)*

### Màu khối Bento thực tế trên `/home` (`border-radius: 28px`, `padding: 20px`)
- **Hero vàng (`Mục tiêu`):** `#f7cb57`, chữ `#3a3450`, không viền.
- **Card thao tác kem (`Học gì tiếp`):** `#fbfaf6`, viền `1px solid #dcddd6`.
- **Card xanh cobalt (`Chuỗi ngày học`):** `~#3c70b6`, chữ `#fff9ee`, không viền.
- **Card xanh teal đậm (`Hôm nay`):** `~#3e8567`, chữ `#fff9ee`, không viền.
- **Card tím (`Hành trình hôm nay`):** `~#755ebb`, chữ `#fff9ee`, không viền.

### Quick-link Tiles pastel (bên trong `Học gì tiếp`, `radius: 16px`, cao `49px`, `padding: 0 10px`)
- Kem đào: `~#faeede` · Cát ấm: `~#f6eede` · Xanh sương mù: `~#e3ebe9` · Mint nhạt: `~#e1f0e3` · Hồng phấn: `~#f5e4e2`.

---

## 3. Typography Scale (Computed & Tokens)

- **Font chính (`--font-sans`, `--font-display`):** `"Nunito Variable", "Nunito", system-ui, sans-serif` (nạp đầy đủ dải weight `200–1000`, normal & italic).
- **Font phụ (`--font-mono`):** `"Noto Sans Variable", "Noto Sans", system-ui, sans-serif` (`100–900`).
- **Đặc điểm thị giác quan trọng:** Body mặc định **rất đậm** (`font-weight: 700`, `16px / 24px`) — chính điều này tạo chất hoạt hình thân thiện, dễ đọc hơn chữ mảnh `400`.
  - Lời chào `<h1>`: `Nunito Variable`, `700`, `18px/18px`, italic, `tracking-tight`, màu `--color-fire`.
  - Sidebar nav: `14px / 18.2px`, thường `700`, đang chọn `800`.
  - Buttons / CTAs: `14px–16px`, `800`, `tracking-tight`.
- **CSS Type scale:** display XL `84px` / LG `56px` / card `48px` / MD `36px` / SM `24px`; body LG `20px` / MD `18px` / SM `16px`; caption `14px`, tiny `12px`, micro `10px`.

---

## 4. Radii, Borders & 3D Cartoon Shadows

- **Thang bo góc đo được:**
  - `--radius`: `8px` (`0.5rem`)
  - `--radius-control` (nút, pill active sidebar, chip header): `12px`
  - Quick-link tiles: `16px`
  - `--radius-card` (card trong sidebar/con): `20px`
  - Bento cards lớn: `28px` (`1.75rem`)
  - `--radius-pill`: `999px`
- **Bóng mềm cho card phẳng:** `0 18px 38px -30px rgba(31, 40, 15, 0.45), 0 1px 0 rgba(31, 40, 15, 0.06)`.
- **Bóng 3D đáy cứng đặc trưng (chữ ký tạo cảm giác bấm "đã tay"):**
  - Primary button: `0 3px 0 #1f5f58, 0 14px 24px -18px rgba(40, 121, 111, 0.72)`.
  - Sidebar active pill: `0 3px 0 rgba(31, 95, 88, 0.55)`.
  - Hub cards (`.hub-card`): `0 6px 0 var(--hub-edge), 0 22px 30px -18px var(--hub-edge)` → khi hover nâng lên `translateY(-4px)` và dày bóng `0 10px 0 var(--hub-edge), 0 28px 34px -18px var(--hub-edge)`.
  - Stamp / sticker token cũ trong CSS: `0 3px 0 ...` và `6px 6px 0` / `11px 11px 0` không blur.

---

## 5. Layout & Component Patterns

### Desktop (`1920×873`)
- **Top banner (khuyến mãi/thông báo):** thanh mảnh có countdown, nút `Xem gói`, nút `×`, mây và mèo ló đầu.
- **Sidebar trái (`<aside>`):** rộng `200px`, thu gọn mượt về `w-16` (`width 0.3s cubic-bezier(0.22, 1, 0.36, 1)`). Gom theo nhóm có nhãn phụ nhỏ; card phụ góc dưới nền `#242b2f`, bo `20px`, viền mảnh.
- **Header trong `<main>`:** trái là lời chào, phải là cụm nút nhỏ bo `12px` (toggle hiệu ứng, pill mời bạn, thông báo, dark/light, đổi palette) + avatar dropdown.
- **Lưới Bento 2 hàng bất đối xứng trên `#f6f4ee`:**
  - Hàng 1 (3 cột): Hero vàng | Action hub kem | Chuỗi ngày (cobalt).
  - Hàng 2 (2 cột): Tiến độ ngày (teal, hẹp) | Hành trình ngang (tím, rộng, đường đứt nét dạng sóng với node đầu mèo).
- **Floating Mascot Button:** góc dưới phải, tròn, hình mèo ló đầu, kéo thả được (`cursor: grab` / `active:cursor-grabbing`).

### Mobile (`390×844` emulated)
- Ẩn hoàn toàn sidebar; dùng **fixed bottom tab bar** cao `65px`, nền `#f6f4ee`, 5 mục; tab active là pill vàng cam có lip đáy 3D.
- **Đảo thứ tự ưu tiên:** Card thao tác nhanh (`Học gì tiếp`) đưa lên **đầu tiên**; `Hành trình hôm nay` đổi từ đường sóng ngang thành **timeline dọc**.
- Quick-link tiles xếp lưới 2 cột (mục cuối chiếm full width).
- Floating mascot button vẫn nằm trên bottom bar, không đè tab điều hướng.

---

## 6. Motion & Component Animation System (Measured from 336 `@keyframes`)

### Easing Curves chuẩn nên học
| Mục đích | Easing | Thời lượng mẫu |
| --- | --- | --- |
| Bouncy spring / overshoot (mascot xuất hiện) | `cubic-bezier(0.34, 1.56, 0.64, 1)` | `0.45s` (`dict-rail-in`) |
| Mèo ló đầu / peek | `cubic-bezier(0.3, 1.3, 0.5, 1)` | `0.5s` (`tour-cat-peek`) |
| Giảm tốc mượt (sidebar collapse, skip intro) | `cubic-bezier(0.22, 1, 0.36, 1)` | `0.3s`–`0.42s` |
| Snappy kiểu iOS (flip, audio icon, replay) | `cubic-bezier(0.32, 0.72, 0, 1)` | `0.18s`–`0.52s` |
| Standard UI (button, nav) | `cubic-bezier(0.4, 0, 0.2, 1)` | `0.15s`–`0.3s` |
| Exit / caption nhanh | `cubic-bezier(0.23, 1, 0.32, 1)` / `ease-in` | `0.18s`–`0.2s` |

### Micro-interactions từng loại component
- **Custom Icons (`.ni-icon`):** `transition: transform 0.2s`; khi hover nhóm cha → `translateY(-1.5px)`, đồng thời nhóm tai mèo `.ni-ears` chạy `ni-ear-wiggle 0.55s ease-in-out`.
- **Hub / Bento Cards (`.hub-card`):** `transition: transform 0.2s, box-shadow 0.2s`; hover nâng `-4px` + bóng đáy giãn từ `6px` → `10px`. Linh vật bên trong bob nhẹ khi rảnh (`hub-bob 3.2s ease-in-out infinite`, `-4px`) và nhảy vui khi hover (`hub-hop 0.6s ease-out infinite`, `-12px`). Hạt trang trí (`hub-float`) trôi `4.4s`, tăng tốc còn `1.8s` khi hover.
- **Quick-Link Tiles (`.quick-link`):** `transition: background-color 0.2s, transform 0.2s`; hover `translateY(-3px)`.
- **Wordmark:** rê chuột từng chữ cái nhún lên `translateY(-0.08em)`.
- **Tour / Milestone Nodes:** hover `scale(1.08) rotate(-6deg)`.
- **Toggle tròn (moon/theme):** hover `scale(1.06) rotate(-8deg)`, active `scale(0.96)`.
- **Modals / Drawers / Slide-overs:**
  - Backdrop: `modal-overlay-in 0.18s ease-out` / exit `0.18s ease-in`.
  - Modal panel: `modal-card-in 0.22s ease-out` (`translateY(16px) scale(0.97)` → `0, 1`).
  - Side drawer / note panel: `0.22s ease-out` (`translateX(16px) scale(0.97)` → `0, 1`).
  - Bottom/top slide-over: `0.3s ease-out` vào, `0.2s ease-in` ra.
  - Accordion/row expand: `grid-template-rows: 0fr → 1fr` trong `0.22s ease-out`.
- **Loading / Feedback / Media:**
  - `loader-bar`: `1.1s cubic-bezier(0.4, 0, 0.6, 1) infinite`
  - `breath`: `2.4s ease-in-out infinite` (`scale(1 → 1.08)`)
  - `audio-pulse`: `1.1s ease-out infinite` (ring shadow lan tỏa)
  - `mic-done-pop`: `0.35s ease-out` (`0.85 → 1.08 → 1`)
  - `chart-draw`: `0.9s ease-out` (`stroke-dashoffset`) + dot pop `0.3s`
  - Idle mascot ticks: `blink 3.2s`, `ear 3s`, `bob 0.36s`, `jump 0.7s`.

---

## 7. Pattern bổ sung từ các trang phụ (Modal, Roadmap, Hub, Vocab, Grammar, Listening)

- **Modal (`Đổi mục tiêu hôm nay`):** nền trắng `#fff`, viền `1px #dcddd6`, bo `20px`, scrim mờ `0.18s ease-out`, card vào `0.22s ease-out` (`translateY(16px) scale(0.97)` → `0, 1`). Nút đóng tròn `×` góc phải trên; input số lớn có focus ring teal `2px` kèm đơn vị (`phút`); dãy preset chips (`radius: 12px`, thường `#e9e7df`, chọn `#28796f`); footer `Huỷ` (outline) + `Lưu` (3D lip).
- **Wizard (`Lộ trình`):** cột giữa thoáng trên nền `#f6f4ee`, thanh progress mảnh ở trên cùng, mèo + speech bubble pill, danh sách card lựa chọn xếp dọc.
- **Exam Hub (`/learn/toeic`):** sidebar mở rộng menu con thụt lề dạng text; card thống kê gộp vòng tròn tiến độ SVG + legend chấm vuông + hàng 4 công cụ có icon duotone; lưới 4 cột card pastel (`mint`, `peach`, `mist`, `blue-grey`) có vòng tròn tiến độ nhỏ ở góc.
- **Pastel Hub (`/vocab` — gần tinh thần KittyBooth nhất):**
  - Banner trên cùng số lớn + 3 nút (`Tra cứu`, `Xem tiến độ`, `Ôn ngay →` 3D).
  - **Empty state card** dùng **viền đứt nét (`~1.5px dashed #dcddd6`)**, nhãn uppercase mờ, nút CTA đậm `#292e31` `+ Tạo bộ từ`.
  - Card tính năng pastel có khối tròn trang trí (quarter-circle blob) nhẹ ở góc dưới phải; badge `Free` nhỏ màu xanh.
- **Danh mục (`Ngữ pháp`):** header có nút quay lại `← Từ vựng` dạng pill + nút `?` tròn; tiêu đề nhóm có **đường kẻ chấm ngang** nối tới vòng tròn số thứ tự màu teal bên phải; lưới 4 cột card trắng bo `16px`.
- **Thư viện media (`Nghe`):** kệ `Kho nghe` gồm 5 hình minh họa phẳng hình học (băng cassette, đĩa vinyl, TV retro, bong bóng thoại, video player) cùng tông màu token; dãy **filter chips pill** có đếm số lượng bên trong (active teal đặc, thường trắng viền `1px`); lưới 5 cột card `16:9` có badge đen mờ ở góc dưới phải thumbnail.

---

## 8. Custom SVG Icon System Specification (100% Zero-Dependency cho KittyBooth)

NyanEnglish thực tế dùng **3 tầng hình ảnh**:
1. **Icon chính `.ni-icon` (tự vẽ):** `viewBox="0 0 24 24"`, render `22×22px` ở sidebar (và `16–22px` ở card/tile). Kiểu **duotone hình khối đặc (filled geometric duotone)** bo tròn, ít chi tiết, **không** dùng `<defs>`, `<clipPath>`, `<mask>` hay `<linearGradient>` nên siêu nhẹ và đổi màu tức thì theo theme.
   - **4 biến CSS điều khiển màu:**
     - `--ni-main`: khối chính theo màu danh mục (xanh lá, vàng amber, xanh trời, coral, hồng).
     - `--ni-soft`: lớp phụ bán trong suốt (`color-mix(in srgb, <main> 55%, transparent)`) tạo chiều sâu 2 lớp không cần khai báo thêm hex.
     - `--ni-cut`: mảng khoét âm tiệp đúng màu nền phía sau (màu sidebar, màu pill active, hoặc nền card).
     - `--ni-eye`: nét biểu cảm mắt/miệng (`stroke-width: 1–1.2`, `round` cap/join).
   - **Quy tắc stroke chọn lọc:** Đa số hình **0 stroke**; chỉ dùng stroke mảnh cho mắt/miệng (`1–1.2`) và quai/chân vật thể dễ nặng khối (tai nghe `2.4`, chân mic `2`, gáy sách `1.3`).
   - **3 nhóm motif:**
     - *Mặt mèo + tai:* gồm `<g class="ni-ears">`, `<g class="ni-eyes-open">`, `<g class="ni-eyes-happy">`.
     - *Đồ vật gắn tai mèo:* (thẻ, tai nghe, mic, sách, bút, xu) có `<g class="ni-ears">`.
     - *Hình học duotone thuần:* (bản đồ gấp, huy hiệu ruy-băng có khoét âm).
   - **Animation khi hover nhóm cha (`.group:hover`):**
     - Cả icon nâng nhẹ: `transform: translateY(-1.5px)` (`transition: transform 0.2s`).
     - Tai mèo lắc: `.ni-ears { transform-box: fill-box; transform-origin: 50% 100%; }` chạy `ni-ear-wiggle 0.55s ease-in-out` (`0%/100%: 0deg`, `30%: -7deg`, `65%: 5deg`).
     - Đổi biểu cảm mắt: `.ni-eyes-open` tắt `opacity: 0`, `.ni-eyes-happy` bật `opacity: 1` (`transition: opacity 0.15s`).
2. **Icon phụ nhỏ (PHÁT HIỆN QUAN TRỌNG):** NyanEnglish **có trộn `Phosphor Icons`** (`viewBox="0 0 256 256"`, single solid path) cho các icon chrome siêu nhỏ (chevron `11–12px`, collapse `14px`, mũi tên `→` `15–16px`).
   - **Quy tắc cho KittyBooth:** `AGENTS.md` cấm tuyệt đối mọi thư viện icon ngoài. Toàn bộ các icon phụ nhỏ (mũi tên, chevron, đóng `×`, tìm kiếm, dấu tick, quay lại, cài đặt...) cũng **bắt buộc tự vẽ SVG `24×24`** riêng tại `src/components/icons/`, mỗi chức năng 1 file độc lập, đăng ký trong `REGISTRY.md` — khóa chuẩn nét tròn dày **`stroke-width: 2.2px`**, `stroke-linecap="round"`, `stroke-linejoin="round"`, dùng `currentColor` để sắc nét trên nền video camera và đồng điệu với bộ icon duotone chính.
3. **Mini-illustrations & Mascot:** Dùng `viewBox` rộng hơn cho linh vật/đồ vật ở header (`22–32px`), nút theme sun/moon `24×24` (hover `scale(1.06) rotate(-8deg)`, press `scale(0.96)`), và kệ minh họa phẳng dùng chung chính xác bảng token màu UI.
4. **Con trỏ chuột:** NyanEnglish dùng PNG cursor mèo `@2x`. *(Tùy chọn cho KittyBooth Desktop — chỉ thêm nếu user thích và không cản trở thao tác căn slot/sticker.)*

---

## 9. Adaptation Rules for KittyBooth (So sánh & Quy tắc áp dụng)

| Khía cạnh | NyanEnglish | Áp dụng cho KittyBooth (v1) |
| --- | --- | --- |
| **Nền chính** | Kem ấm `#f6f4ee` (`jade`) | Kem pastel ấm hơn (gần nhóm `warm`), giữ vùng preview camera & editor **yên tĩnh** để không lệch cảm nhận màu ảnh/filter. |
| **Màu Bento Card** | Bão hòa cao (vàng, cobalt, teal, tím) | Chỉ dùng 1–2 màu nhấn nổi ở **Landing**; trong **Studio Editor / Capture** dùng card kem/trắng + pastel dịu để ưu tiên ảnh chụp của khách. |
| **Navigation** | Sidebar tối `#343c40` (PC) + Bottom bar `65px` (Mobile) | Giữ tư duy tách cứng `views/desktop/` vs `views/mobile/`; PC Studio 3 cột **khóa nền/panel kem sáng dịu** (không dùng sidebar tối trong Studio để giữ màu ảnh/filter trung thực), Mobile dùng bottom thumb-zone `100dvh` + Safe Area. |
| **Độ nổi & bóng** | Bóng đáy 3D cứng (`0 3px 0`, `0 6px 0` → `0 10px 0`) | Áp bóng 3D đáy cứng cho **nút chụp, CTA chính, pill tab đang chọn, card frame nổi bật**; nhấn xuống dịch `translateY(2–3px)` và rút lip bóng tương ứng. Không rải bóng cứng lên mọi control nhỏ. |
| **Typography** | `Nunito Variable` (`700` body, `800` CTA/nav) | Rất hợp chất dễ thương của KittyBooth và hỗ trợ tiếng Việt tốt (hoặc cặp `Nunito` + `Be Vietnam Pro` — kiểm tra dấu tiếng Việt thực tế khi triển khai). |
| **Icons** | Duotone filled `22×22` + tai mèo lắc | Tuân thủ `AGENTS.md`: **100% custom unique SVG** tại `src/components/icons/` (1 chức năng = 1 icon, ghi vào `REGISTRY.md`). Dùng phong cách **duotone hình khối hoặc nét tròn dày** theo mẫu reference cuối cùng của anh Kiên; thêm micro-wiggle nhẹ khi hover. |
| **Motion** | 336 keyframes, spring overshoot + idle bob | Chọn lọc bộ nhỏ gọn có chủ đích: spring `cubic-bezier(0.34, 1.56, 0.64, 1)` cho **Print Reveal / sticker snap / mascot**, `cubic-bezier(0.32, 0.72, 0, 1)` cho **bottom sheet / tab / modal**, `0.15s–0.22s` cho press/hover. Bắt buộc bọc `@media (prefers-reduced-motion: reduce)`. |
| **Mùa vụ (`data-xmas`)** | Tuyết rơi + đèn trang trí | Bỏ qua trong v1 core; nếu làm theme lễ hội thì tách feature flag riêng sau v1. |
