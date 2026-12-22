"""Visual debug overlay renderer for `detect_slots.py`."""

from __future__ import annotations

import math
from pathlib import Path
from typing import Any

import cv2
import numpy as np


def render_debug_overlay(
    image_path: str | Path,
    slots: list[dict[str, Any]],
    output_path: str | Path,
    max_width: int = 900,
) -> None:
    """Render detected rotated slots on a checkerboard using Canvas 2D transform math."""
    img = cv2.imread(str(image_path), cv2.IMREAD_UNCHANGED)
    if img is None:
        return

    h, w = img.shape[:2]
    scale = min(1.0, max_width / float(w))
    dw, dh = max(1, int(round(w * scale))), max(1, int(round(h * scale)))
    resized = cv2.resize(img, (dw, dh), interpolation=cv2.INTER_AREA)

    cell = 16
    yy, xx = np.indices((dh, dw))
    checker = (((yy // cell) + (xx // cell)) % 2 == 0).astype(np.uint8)
    bg = np.repeat(np.where(checker[:, :, None] == 1, 245, 224).astype(np.uint8), 3, axis=2)

    alpha = resized[:, :, 3:4].astype(np.float32) / 255.0
    rgb = resized[:, :, :3].astype(np.float32)
    canvas = (rgb * alpha + bg.astype(np.float32) * (1.0 - alpha)).astype(np.uint8)

    overlay = canvas.copy()
    for slot in slots:
        cx = (slot["x"] + slot["w"] / 2.0) * dw
        cy = (slot["y"] + slot["h"] / 2.0) * dh
        sw, sh = slot["w"] * dw, slot["h"] * dh
        rad = math.radians(slot["rotation"])
        cos_a, sin_a = math.cos(rad), math.sin(rad)

        corners = [
            [int(round(cx + dx * cos_a - dy * sin_a)), int(round(cy + dx * sin_a + dy * cos_a))]
            for dx, dy in [(-sw / 2, -sh / 2), (sw / 2, -sh / 2), (sw / 2, sh / 2), (-sw / 2, sh / 2)]
        ]
        pts = np.array(corners, dtype=np.int32)
        color = (127, 108, 238) if slot["rotation"] == 0 else (64, 158, 255)
        cv2.fillPoly(overlay, [pts], color)
        cv2.polylines(canvas, [pts], isClosed=True, color=color, thickness=3, lineType=cv2.LINE_AA)

        label = f"#{slot['index'] + 1}" + (f" ({slot['rotation']:+.1f}d)" if slot["rotation"] != 0 else "")
        font_scale = max(0.55, min(1.0, dw / 700.0))
        (tw, th), _ = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, font_scale, 2)
        tx, ty = int(cx - tw / 2), int(cy + th / 2)
        cv2.rectangle(canvas, (tx - 8, ty - th - 8), (tx + tw + 8, ty + 8), (35, 25, 22), -1)
        cv2.putText(canvas, label, (tx, ty), cv2.FONT_HERSHEY_SIMPLEX, font_scale, (255, 250, 240), 2, cv2.LINE_AA)

    blended = cv2.addWeighted(overlay, 0.16, canvas, 0.84, 0)
    out = Path(output_path)
    out.parent.mkdir(parents=True, exist_ok=True)
    cv2.imwrite(str(out), blended)
