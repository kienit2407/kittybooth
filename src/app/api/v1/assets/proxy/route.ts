import { NextResponse } from "next/server";
import { validateProxyAssetUrl } from "@/lib/r2/proxy-guard";

export const dynamic = "force-dynamic";
export const preferredRegion = ["sin1", "hkg1"];

const ALLOWED_IMAGE_MIME_RE = /^image\/(png|webp|jpeg|svg\+xml)(\s*;.*)?$/i;
const ALLOWED_AR_ASSET_MIME_RE =
  /^(image\/(png|webp|jpeg|svg\+xml)|model\/gltf-binary|application\/octet-stream|application\/wasm|(application|text)\/javascript)(\s*;.*)?$/i;
const MAX_PROXY_BYTES = 20 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 12_000;

/**
 * Same-origin Edge streaming proxy for public KittyBooth R2 catalog assets.
 * Runs at the nearest Edge POP (zero cold start, streams large PNGs without
 * Node.js serverless payload limits) and prevents Canvas CORS failures across
 * www/apex domains and iOS Safari.
 */
export async function GET(request: Request) {
  const publicUrl = process.env.R2_PUBLIC_URL?.trim();
  let allowedOrigin: string;
  try {
    if (!publicUrl) throw new Error("missing R2_PUBLIC_URL");
    allowedOrigin = new URL(publicUrl).origin;
  } catch {
    return NextResponse.json(
      { error: "Chưa cấu hình kho ảnh R2." },
      { status: 500 },
    );
  }

  const reqUrl = new URL(request.url);
  const check = validateProxyAssetUrl(reqUrl.searchParams.get("url"), allowedOrigin);
  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: check.status });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const upstream = await fetch(check.url.toString(), {
      method: "GET",
      redirect: "error",
      signal: controller.signal,
    });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { error: "Không tìm thấy ảnh khung trên kho lưu trữ." },
        { status: upstream.status === 404 ? 404 : 502 },
      );
    }

    const contentType = upstream.headers.get("content-type") ?? "";
    const isArPath =
      check.url.pathname.startsWith("/accessories/") ||
      check.url.pathname.startsWith("/mediapipe/");
    const mimeOk = isArPath
      ? ALLOWED_AR_ASSET_MIME_RE.test(contentType)
      : ALLOWED_IMAGE_MIME_RE.test(contentType);
    if (!mimeOk) {
      return NextResponse.json(
        { error: "Định dạng tài nguyên không hợp lệ." },
        { status: 415 },
      );
    }

    const contentLength = Number(upstream.headers.get("content-length") ?? "0");
    if (Number.isFinite(contentLength) && contentLength > MAX_PROXY_BYTES) {
      return NextResponse.json(
        { error: "Ảnh vượt quá giới hạn dung lượng." },
        { status: 413 },
      );
    }

    const headers = new Headers({
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    });
    if (Number.isFinite(contentLength) && contentLength > 0) {
      headers.set("Content-Length", String(contentLength));
    }

    return new NextResponse(upstream.body, {
      status: 200,
      headers,
    });
  } catch {
    return NextResponse.json(
      { error: "Không thể tải ảnh từ kho lưu trữ lúc này." },
      { status: 502 },
    );
  } finally {
    clearTimeout(timer);
  }
}
