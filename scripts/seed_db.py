"""Metadata normalization & idempotent Neon PostgreSQL upsert helpers."""

from __future__ import annotations

import json
import os
import re
import unicodedata
from pathlib import Path
from typing import Any

import psycopg2

from detect_slots import detect_frame_slots

CATEGORY_OVERRIDES: dict[int, tuple[str, str, int]] = {
    11: ("Frame Basic", "basic", 1),
    13: ("Frame Amazing", "amazing", 2),
    10: ("Frame Cartoon", "cartoon", 3),
    19: ("Frame Chụp Cùng Idol", "chup-cung-idol", 4),
    16: ("Frame IDOL Hoạt Họa", "idol-hoat-hoa", 5),
    18: ("Frame Sự Kiện", "su-kien", 6),
    15: ("Frame Đại Học", "dai-hoc", 7),
}


def slugify_vi(text: str) -> str:
    clean = text.replace("đ", "d").replace("Đ", "D")
    clean = unicodedata.normalize("NFKD", clean).encode("ascii", "ignore").decode("ascii")
    clean = re.sub(r"^frame[\s_-]+", "", clean.strip(), flags=re.IGNORECASE)
    return re.sub(r"[^a-zA-Z0-9]+", "-", clean.lower()).strip("-") or "khac"


def normalize_category(raw: dict[str, Any], fallback_order: int) -> dict[str, Any]:
    cid = int(raw["id"])
    if cid in CATEGORY_OVERRIDES:
        name, slug, order = CATEGORY_OVERRIDES[cid]
    else:
        name = re.sub(r"[\u2600-\u27bf\U0001f300-\U0001faff\ufe0f]+", "", str(raw["name"])).strip()
        slug, order = slugify_vi(name), fallback_order
    return {"source_id": cid, "name": name, "slug": slug, "sort_order": order}


def prepare_frame_payloads(source_dir: Path, limit: int) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    cats_raw = json.loads((source_dir / "data" / "categories.json").read_text(encoding="utf-8"))["data"]
    categories = [normalize_category(c, idx + 1) for idx, c in enumerate(cats_raw)]
    cat_by_source_id = {c["source_id"]: c["slug"] for c in categories}

    frames_raw = json.loads((source_dir / "data" / "images.json").read_text(encoding="utf-8"))
    if limit > 0:
        frames_raw = frames_raw[:limit]

    prepared: list[dict[str, Any]] = []
    for item in frames_raw:
        filename = str(item["filename"])
        png_path = source_dir / "images" / filename
        detected = detect_frame_slots(png_path)
        raw_shape = str(item.get("frame") or "grid")
        prepared.append({
            "source_filename": filename,
            "name": str(item.get("name") or Path(filename).stem).strip(),
            "category_slug": cat_by_source_id[int(item["category_id"])],
            "frame_shape": "custom" if raw_shape == "custom_5" else raw_shape,
            "layout_type": str(item.get("layout_type") or "standard"),
            "png_path": png_path,
            "raw_key": f"frames/raw/{filename}",
            "thumb_key": f"frames/thumbs/{Path(filename).stem}.webp",
            "canvas_width": detected.canvas_width,
            "canvas_height": detected.canvas_height,
            "slots": detected.slots,
            "visible_locales": item.get("visible_locales"),
            "warnings": detected.warnings,
        })
    return categories, prepared


def prepare_stickers(stickers_dir: Path) -> list[dict[str, Any]]:
    manifest_path = stickers_dir / "manifest.json"
    if not manifest_path.exists():
        return []
    prepared: list[dict[str, Any]] = []
    for idx, item in enumerate(json.loads(manifest_path.read_text(encoding="utf-8")), start=1):
        svg_path = stickers_dir / item["file"]
        if not svg_path.exists():
            raise FileNotFoundError(f"Thiếu file sticker SVG: {svg_path}")
        category = str(item["category"]).strip().lower()
        prepared.append({
            "name": str(item["name"]).strip(),
            "category": category,
            "sort_order": int(item.get("sort_order", idx)),
            "svg_path": svg_path,
            "r2_key": f"stickers/{category}/{svg_path.name}",
        })
    return prepared


def upsert_database(
    categories: list[dict[str, Any]],
    frames: list[dict[str, Any]],
    stickers: list[dict[str, Any]],
    public_url: str,
) -> dict[str, int]:
    """Idempotently upsert categories, frames (preserving verified slots), and stickers."""
    db_url = os.getenv("DATABASE_URL", "").strip()
    if not db_url:
        raise RuntimeError("Thiếu biến môi trường DATABASE_URL.")

    counts = {"categories": 0, "frames": 0, "stickers": 0}
    with psycopg2.connect(db_url) as conn:
        with conn.cursor() as cur:
            slug_to_id: dict[str, int] = {}
            for cat in categories:
                cur.execute(
                    """
                    INSERT INTO categories (name, slug, sort_order, is_active)
                    VALUES (%s, %s, %s, TRUE)
                    ON CONFLICT (slug) DO UPDATE
                      SET name = EXCLUDED.name, sort_order = EXCLUDED.sort_order
                    RETURNING id
                    """,
                    (cat["name"], cat["slug"], cat["sort_order"]),
                )
                slug_to_id[cat["slug"]] = int(cur.fetchone()[0])
                counts["categories"] += 1

            for fr in frames:
                visible_locales = (
                    json.dumps(fr["visible_locales"], ensure_ascii=False)
                    if fr["visible_locales"] is not None
                    else None
                )
                cur.execute(
                    """
                    INSERT INTO frames (
                      category_id, source_filename, name, frame_shape, layout_type,
                      image_url, thumbnail_url, canvas_width, canvas_height,
                      slots, visible_locales, is_pro, is_verified, updated_at
                    )
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s::jsonb, %s::jsonb, FALSE, FALSE, NOW())
                    ON CONFLICT (source_filename) DO UPDATE
                      SET category_id = EXCLUDED.category_id,
                          name = EXCLUDED.name,
                          frame_shape = EXCLUDED.frame_shape,
                          layout_type = EXCLUDED.layout_type,
                          image_url = EXCLUDED.image_url,
                          thumbnail_url = EXCLUDED.thumbnail_url,
                          canvas_width = EXCLUDED.canvas_width,
                          canvas_height = EXCLUDED.canvas_height,
                          slots = CASE WHEN frames.is_verified THEN frames.slots ELSE EXCLUDED.slots END,
                          visible_locales = EXCLUDED.visible_locales,
                          updated_at = NOW()
                    """,
                    (
                        slug_to_id[fr["category_slug"]],
                        fr["source_filename"],
                        fr["name"],
                        fr["frame_shape"],
                        fr["layout_type"],
                        f"{public_url}/{fr['raw_key']}",
                        f"{public_url}/{fr['thumb_key']}",
                        fr["canvas_width"],
                        fr["canvas_height"],
                        json.dumps(fr["slots"]),
                        visible_locales,
                    ),
                )
                counts["frames"] += 1

            for st in stickers:
                image_url = f"{public_url}/{st['r2_key']}"
                cur.execute(
                    "UPDATE stickers SET name = %s, category = %s, sort_order = %s, is_active = TRUE WHERE image_url = %s",
                    (st["name"], st["category"], st["sort_order"], image_url),
                )
                if cur.rowcount == 0:
                    cur.execute(
                        "INSERT INTO stickers (name, category, image_url, is_active, sort_order) VALUES (%s, %s, %s, TRUE, %s)",
                        (st["name"], st["category"], image_url, st["sort_order"]),
                    )
                counts["stickers"] += 1
        conn.commit()
    return counts
