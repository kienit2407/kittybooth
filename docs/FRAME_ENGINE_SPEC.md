# KittyBooth — 2-Layer Tilted-Slot Frame Engine Spec

## 1. Normalized Slot Coordinate System
Every frame stores an array of slots in `frames.slots` (JSONB). All positional and size coordinates are normalized to `0..1` relative to the frame's original PNG dimensions (`canvas_width × canvas_height`):

```ts
export type FrameSlot = {
  index: number;
  x: number;        // 0..1 from left edge
  y: number;        // 0..1 from top edge
  w: number;        // 0..1 width ratio
  h: number;        // 0..1 height ratio
  rotation: number; // degrees clockwise around slot center (cx, cy)
};
```

## 2. Mandatory 3-Pass Canvas Render Order
1. **Optional Basic Frame Background:** If the active frame belongs to the `Basic` category and a custom pastel/pattern color is selected, fill `(0, 0, canvasW, canvasH)` first.
2. **Layer 1 — Clipped & Rotated Photos (per slot):**
   - Compute center: `cx = (slot.x + slot.w / 2) * canvasW`, `cy = (slot.y + slot.h / 2) * canvasH`.
   - Apply **2–3% bleed** on width/height (`bleed = 1.025`) to avoid hairline anti-aliasing gaps behind curved, heart, or tilted transparent cutouts.
   - `ctx.save()` → `ctx.translate(cx, cy)` → `ctx.rotate((slot.rotation * Math.PI) / 180)` → clip expanded rect centered at `(0, 0)` → draw photo using `object-fit: cover` + user `panX`, `panY`, `zoom` + active WebGL/color filter → `ctx.restore()`.
3. **Layer 2 — Transparent PNG Frame Overlay:**
   - Draw the raw PNG frame on top at `(0, 0, canvasW, canvasH)` so curved borders, hearts, stickers, and idol cutouts mask photo edges sharply.
4. **Layer 3 — User Decorations:**
   - Render film-style Date Stamp (`DD.MM.YYYY`), Vietnamese `Aa` text layers, and draggable Sticker layers in z-order.

## 3. Export Standards
- **HD Photo:** 2×/3× canvas resolution, filename `KittyBooth_YYYYMMDD_HHmmss.png`.
- **Story 9:16:** Strip centered on a pastel or soft-blurred background with subtle shadow and small KittyBooth mark.
- **Video:** Prefer native `video/mp4` via `MediaRecorder` (`KittyBooth_YYYYMMDD_HHmmss.mp4`); fall back cleanly to `.webm` when unsupported.
