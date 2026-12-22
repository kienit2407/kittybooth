# KittyBooth Automation Scripts (Phase 2)

Python 3 automation pipeline for frame slot detection, R2 asset upload, and idempotent Neon PostgreSQL seeding.

## Dependencies
```bash
pip3 install -r scripts/requirements.txt
```

## Scripts
- `detect_slots.py` — Scans transparent RGBA PNG frames via OpenCV connected components + `minAreaRect` to output normalized `0..1` slots (`{ index, x, y, w, h, rotation }`) sorted top-to-bottom, left-to-right. Filters outer die-cut margins, tiny film sprockets, and doodle scraps while preserving edge-flush slots, Student ID avatar slots, and genuinely tilted rectangles.
- `slot_debug_render.py` — Renders visual overlay PNGs (`--debug-dir`) using the exact Canvas 2D rotated-rect transform math.
- `upload_r2.py` — Generates `480px` WebP thumbnails (`quality=82`), uploads raw PNGs (`frames/raw/`), thumbnails (`frames/thumbs/`), and 16 bespoke SVG stickers (`stickers/<category>/`) to Cloudflare R2 with concurrent workers and skip-existing safety (`--dry-run`, `--limit`, `--overwrite`).
- `seed_db.py` — Normalizes categories & frame metadata and runs idempotent PostgreSQL upserts (`categories` by `slug`, `frames` by `source_filename` preserving manually verified `slots`, `stickers` by `image_url`).

## Usage Examples
```bash
# Visual dry-run on selected frames
python3 scripts/detect_slots.py \
  --source-dir /Users/kinit/Downloads/photoxinhh_frames \
  --filenames "69ff1bb477e7e.png,6a01ab23024af.png" \
  --debug-dir /tmp/kittybooth_debug

# Dry-run R2 & Neon sync (no writes)
python3 scripts/upload_r2.py --dry-run

# Live idempotent sync (skips existing R2 objects by default)
python3 scripts/upload_r2.py --workers 8
```
