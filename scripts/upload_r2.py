#!/usr/bin/env python3
"""KittyBooth Phase 2 — R2 asset uploader & idempotent Neon PostgreSQL seeder."""

from __future__ import annotations

import argparse
import io
import json
import os
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any

import boto3
from botocore.config import Config
from dotenv import load_dotenv
from PIL import Image

from seed_db import prepare_frame_payloads, prepare_stickers, upsert_database

THUMB_MAX_WIDTH = 480
THUMB_WEBP_QUALITY = 82
CACHE_CONTROL_IMMUTABLE = "public, max-age=31536000, immutable"


def make_webp_thumbnail(png_path: Path) -> bytes:
    with Image.open(png_path) as im:
        rgba = im.convert("RGBA")
        w, h = rgba.size
        if w > THUMB_MAX_WIDTH:
            new_h = max(1, int(round(h * (THUMB_MAX_WIDTH / float(w)))))
            rgba = rgba.resize((THUMB_MAX_WIDTH, new_h), Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        rgba.save(buf, format="WEBP", quality=THUMB_WEBP_QUALITY, method=4)
        return buf.getvalue()


def create_r2_client() -> tuple[Any, str, str]:
    required = ["R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET_NAME", "R2_PUBLIC_URL"]
    missing = [k for k in required if not os.getenv(k)]
    if missing:
        raise RuntimeError(f"Thiếu biến môi trường R2: {', '.join(missing)}")

    account_id = os.environ["R2_ACCOUNT_ID"].strip()
    bucket = os.environ["R2_BUCKET_NAME"].strip()
    public_url = os.environ["R2_PUBLIC_URL"].strip().rstrip("/")
    client = boto3.client(
        "s3",
        endpoint_url=f"https://{account_id}.r2.cloudflarestorage.com",
        aws_access_key_id=os.environ["R2_ACCESS_KEY_ID"].strip(),
        aws_secret_access_key=os.environ["R2_SECRET_ACCESS_KEY"].strip(),
        region_name="auto",
        config=Config(signature_version="s3v4", retries={"max_attempts": 3}),
    )
    return client, bucket, public_url


def list_existing_keys(client: Any, bucket: str, prefixes: tuple[str, ...]) -> set[str]:
    existing: set[str] = set()
    paginator = client.get_paginator("list_objects_v2")
    for prefix in prefixes:
        for page in paginator.paginate(Bucket=bucket, Prefix=prefix):
            for obj in page.get("Contents", []):
                existing.add(obj["Key"])
    return existing


def upload_bytes(
    client: Any,
    bucket: str,
    key: str,
    body: bytes,
    content_type: str,
    existing_keys: set[str],
    overwrite: bool,
) -> str:
    if not overwrite and key in existing_keys:
        return "skipped"
    client.put_object(
        Bucket=bucket,
        Key=key,
        Body=body,
        ContentType=content_type,
        CacheControl=CACHE_CONTROL_IMMUTABLE,
    )
    return "uploaded"


def main() -> None:
    parser = argparse.ArgumentParser(description="KittyBooth R2 uploader & Neon seeder")
    parser.add_argument("--source-dir", type=Path, default=Path("/Users/kinit/Downloads/photoxinhh_frames"))
    parser.add_argument("--stickers-dir", type=Path, default=Path("assets/stickers"))
    parser.add_argument("--env-file", type=Path, default=Path(".env.local"))
    parser.add_argument("--limit", type=int, default=0, help="Limit frames processed (0 = all)")
    parser.add_argument("--workers", type=int, default=8, help="Concurrent R2 upload threads")
    parser.add_argument("--dry-run", action="store_true", help="Scan & compute sizes without R2/DB writes")
    parser.add_argument("--overwrite", action="store_true", help="Overwrite existing objects on R2")
    parser.add_argument("--skip-frames", action="store_true", help="Skip frame upload & frame upsert")
    parser.add_argument("--skip-stickers", action="store_true", help="Skip sticker upload & sticker upsert")
    args = parser.parse_args()

    if args.env_file.exists():
        load_dotenv(args.env_file, override=False)

    categories, frames = ([], []) if args.skip_frames else prepare_frame_payloads(args.source_dir, args.limit)
    stickers = [] if args.skip_stickers else prepare_stickers(args.stickers_dir)

    if args.dry_run:
        sample_n = min(10, len(frames))
        sample_thumbs = sum(len(make_webp_thumbnail(f["png_path"])) for f in frames[:sample_n])
        print(
            json.dumps(
                {
                    "mode": "dry-run",
                    "categories": len(categories),
                    "frames": len(frames),
                    "stickers": len(stickers),
                    "zero_slot_frames": [f["source_filename"] for f in frames if not f["slots"]],
                    "avg_sample_thumb_kb": round((sample_thumbs / max(1, sample_n)) / 1024.0, 1),
                    "sample_frame_keys": [f["raw_key"] for f in frames[:3]],
                    "sample_thumb_keys": [f["thumb_key"] for f in frames[:3]],
                    "sample_sticker_keys": [s["r2_key"] for s in stickers[:3]],
                },
                ensure_ascii=False,
                indent=2,
            )
        )
        return

    client, bucket, public_url = create_r2_client()
    existing = set() if args.overwrite else list_existing_keys(client, bucket, ("frames/", "stickers/"))
    stats = {"uploaded": 0, "skipped": 0, "errors": 0}

    def sync_frame(fr: dict[str, Any]) -> list[str]:
        return [
            upload_bytes(client, bucket, fr["raw_key"], fr["png_path"].read_bytes(), "image/png", existing, args.overwrite),
            upload_bytes(client, bucket, fr["thumb_key"], make_webp_thumbnail(fr["png_path"]), "image/webp", existing, args.overwrite),
        ]

    def sync_sticker(st: dict[str, Any]) -> list[str]:
        return [upload_bytes(client, bucket, st["r2_key"], st["svg_path"].read_bytes(), "image/svg+xml", existing, args.overwrite)]

    with ThreadPoolExecutor(max_workers=max(1, args.workers)) as pool:
        futures = [pool.submit(sync_frame, fr) for fr in frames] + [pool.submit(sync_sticker, st) for st in stickers]
        for fut in as_completed(futures):
            try:
                for st_res in fut.result():
                    stats[st_res] += 1
            except Exception as exc:
                stats["errors"] += 1
                print(f"[R2 ERROR] {exc}")

    if stats["errors"] > 0:
        raise SystemExit(f"Dừng đồng bộ DB vì có {stats['errors']} lỗi upload R2.")

    db_counts = upsert_database(categories, frames, stickers, public_url)
    print(json.dumps({"mode": "live", "r2": stats, "database": db_counts}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
