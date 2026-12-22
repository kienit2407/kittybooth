#!/usr/bin/env python3
"""KittyBooth Phase 2 — Automatic transparent slot detector for PNG frames."""

from __future__ import annotations

import argparse
import json
import math
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import cv2
import numpy as np

from slot_debug_render import render_debug_overlay

ALPHA_TRANSPARENT_THRESHOLD = 128
MIN_SLOT_AREA_RATIO = 0.015
SCRAP_RELATIVE_AREA = 0.25
SCRAP_ABSOLUTE_RATIO = 0.035


@dataclass
class DetectedFrameResult:
    filename: str
    canvas_width: int
    canvas_height: int
    slots: list[dict[str, Any]]
    warnings: list[str]


def _extract_canonical_box(
    rect: tuple[tuple[float, float], tuple[float, float], float],
) -> tuple[float, float, float, float, float]:
    """Return (cx, cy, rw, rh, rotation_deg) with clockwise rotation in [-45, 45]."""
    box = cv2.boxPoints(rect)
    cx, cy = float(np.mean(box[:, 0])), float(np.mean(box[:, 1]))
    e0, e1 = box[1] - box[0], box[2] - box[1]
    len0, len1 = float(np.hypot(e0[0], e0[1])), float(np.hypot(e1[0], e1[1]))

    h_vec, rw, rh = (e0, len0, len1) if abs(e0[0]) >= abs(e0[1]) else (e1, len1, len0)
    if h_vec[0] < 0:
        h_vec = -h_vec

    angle_deg = math.degrees(math.atan2(float(h_vec[1]), float(h_vec[0])))
    while angle_deg > 45.0:
        angle_deg -= 90.0
    while angle_deg <= -45.0:
        angle_deg += 90.0
    return cx, cy, rw, rh, angle_deg


def _is_outer_margin(x: int, y: int, cw: int, ch: int, area: int, img_w: int, img_h: int) -> bool:
    """Reject transparent outer borders while keeping real edge-flush photo slots."""
    touches = sum([x == 0, y == 0, x + cw >= img_w, y + ch >= img_h])
    if touches == 0:
        return False
    aabb_fill = area / max(cw * ch, 1)
    spans_canvas = cw >= 0.97 * img_w and ch >= 0.97 * img_h
    return touches >= 3 or aabb_fill < 0.35 or (spans_canvas and aabb_fill < 0.55)


def _sort_slots_reading_order(raw_slots: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Cluster slots into horizontal rows (top->bottom) and sort left->right per row."""
    rows: list[list[dict[str, Any]]] = []
    for slot in sorted(raw_slots, key=lambda s: s["y"] + s["h"] / 2.0):
        cy = slot["y"] + slot["h"] / 2.0
        for row in rows:
            row_cy = sum(r["y"] + r["h"] / 2.0 for r in row) / len(row)
            row_h = sum(r["h"] for r in row) / len(row)
            if abs(cy - row_cy) <= max(0.035, 0.35 * min(slot["h"], row_h)):
                row.append(slot)
                break
        else:
            rows.append([slot])

    rows.sort(key=lambda r: sum(s["y"] + s["h"] / 2.0 for s in r) / len(r))
    ordered = [s for row in rows for s in sorted(row, key=lambda s: s["x"] + s["w"] / 2.0)]
    for idx, slot in enumerate(ordered):
        slot["index"] = idx
    return ordered


def _clamp01(value: float) -> float:
    return round(min(1.0, max(0.0, value)), 5)


def detect_frame_slots(image_path: str | Path) -> DetectedFrameResult:
    """Detect transparent photo slots in a single RGBA PNG frame."""
    path = Path(image_path)
    img = cv2.imread(str(path), cv2.IMREAD_UNCHANGED)
    if img is None:
        raise FileNotFoundError(f"Không thể đọc ảnh PNG: {path}")

    img_h, img_w = img.shape[:2]
    warnings: list[str] = []
    if img.ndim != 3 or img.shape[2] < 4:
        return DetectedFrameResult(path.name, img_w, img_h, [], ["Ảnh không có kênh alpha (RGBA)."])

    mask = (img[:, :, 3] < ALPHA_TRANSPARENT_THRESHOLD).astype(np.uint8)
    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(mask, connectivity=4)
    total_area = float(img_w * img_h)

    candidates: list[dict[str, Any]] = []
    for label_id in range(1, num_labels):
        x, y, cw, ch, area = [int(v) for v in stats[label_id]]
        ratio = area / total_area
        if ratio < MIN_SLOT_AREA_RATIO or _is_outer_margin(x, y, cw, ch, area, img_w, img_h):
            continue
        candidates.append({"label_id": label_id, "x": x, "y": y, "cw": cw, "ch": ch, "area": area, "ratio": ratio})

    # Drop tiny irregular doodle-split scraps (low AABB fill) while keeping small ID-card slots.
    if len(candidates) > 1:
        max_area = max(c["area"] for c in candidates)
        kept = [
            c
            for c in candidates
            if not (
                c["area"] < SCRAP_RELATIVE_AREA * max_area
                and c["ratio"] < SCRAP_ABSOLUTE_RATIO
                and (c["area"] / max(c["cw"] * c["ch"], 1)) < 0.65
            )
        ]
        if len(kept) < len(candidates):
            warnings.append(f"Đã lọc {len(candidates) - len(kept)} mảnh trong suốt nhỏ.")
        candidates = kept

    raw_slots: list[dict[str, Any]] = []
    for c in candidates:
        comp_mask = (labels == c["label_id"]).astype(np.uint8)
        contours, _ = cv2.findContours(comp_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        if not contours:
            continue
        cx, cy, rw, rh, angle_deg = _extract_canonical_box(cv2.minAreaRect(max(contours, key=cv2.contourArea)))
        rect_area, aabb_area = max(rw * rh, 1.0), max(float(c["cw"] * c["ch"]), 1.0)
        rect_fill, area_gain = c["area"] / rect_area, rect_area / aabb_area

        is_tilted = (abs(angle_deg) >= 2.0 and rect_fill >= 0.85 and area_gain <= 0.95) or (
            abs(angle_deg) >= 1.5 and rect_fill >= 0.92 and area_gain <= 0.97
        )
        if is_tilted:
            raw_slots.append({
                "index": 0,
                "x": _clamp01((cx - rw / 2.0) / img_w),
                "y": _clamp01((cy - rh / 2.0) / img_h),
                "w": round(max(0.001, min(1.0, rw / img_w)), 5),
                "h": round(max(0.001, min(1.0, rh / img_h)), 5),
                "rotation": round(angle_deg, 2),
            })
        else:
            raw_slots.append({
                "index": 0,
                "x": _clamp01(c["x"] / img_w),
                "y": _clamp01(c["y"] / img_h),
                "w": round(max(0.001, min(1.0, c["cw"] / img_w)), 5),
                "h": round(max(0.001, min(1.0, c["ch"] / img_h)), 5),
                "rotation": 0.0,
            })

    slots = _sort_slots_reading_order(raw_slots)
    if not slots:
        warnings.append("Không phát hiện được slot trong suốt nào.")
    return DetectedFrameResult(path.name, img_w, img_h, slots, warnings)


def main() -> None:
    parser = argparse.ArgumentParser(description="KittyBooth automatic frame slot detector")
    parser.add_argument("--image", type=Path, help="Single PNG frame path")
    parser.add_argument("--source-dir", type=Path, help="Directory with data/images.json & images/")
    parser.add_argument("--filenames", type=str, help="Comma-separated filenames to scan")
    parser.add_argument("--limit", type=int, default=0, help="Limit number of frames in batch mode")
    parser.add_argument("--debug-dir", type=Path, help="Directory to save visual overlay PNGs")
    parser.add_argument("--output", type=Path, help="Optional JSON output file")
    args = parser.parse_args()

    results: list[dict[str, Any]] = []
    if args.image:
        res = detect_frame_slots(args.image)
        if args.debug_dir:
            render_debug_overlay(args.image, res.slots, args.debug_dir / f"debug_{args.image.name}")
        results.append(res.__dict__)
    elif args.source_dir:
        items = json.loads((args.source_dir / "data" / "images.json").read_text(encoding="utf-8"))
        if args.filenames:
            wanted = {f.strip() for f in args.filenames.split(",") if f.strip()}
            items = [it for it in items if it["filename"] in wanted]
        if args.limit > 0:
            items = items[: args.limit]
        for it in items:
            img_path = args.source_dir / "images" / it["filename"]
            res = detect_frame_slots(img_path)
            if args.debug_dir:
                render_debug_overlay(img_path, res.slots, args.debug_dir / f"debug_{it['filename']}")
            results.append({
                "filename": res.filename,
                "name": it.get("name"),
                "frame_shape": "custom" if it.get("frame") == "custom_5" else it.get("frame"),
                "layout_type": it.get("layout_type", "standard"),
                "canvas_width": res.canvas_width,
                "canvas_height": res.canvas_height,
                "slot_count": len(res.slots),
                "slots": res.slots,
                "warnings": res.warnings,
            })
    else:
        parser.error("Cần truyền --image hoặc --source-dir.")

    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(results, ensure_ascii=False, indent=2) if len(results) <= 20 else f"Scanned {len(results)} frames.")


if __name__ == "__main__":
    main()
