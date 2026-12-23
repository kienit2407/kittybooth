import { NextResponse } from "next/server";
import { getR2Config } from "@/lib/env";
import { validateProxyAssetUrl } from "@/lib/r2/proxy-guard";

const ALLOWED_IMAGE_MIME_RE = /^image\/(png|webp|jpeg|svg\+xml)(\s*;.*)?$/i;
const MAX_PROXY_BYTES = 20 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 15_000;

/**
 * Same-origin read-only fallback proxy for public KittyBooth R2 catalog assets.
 * Prevents Canvas CORS failures across www/apex domains, Vercel previews,
 * and iOS Safari CORS cache poisoning.
 */
export async function GET(request: Request) {
  let allowedOrigin: string;
  try {
    allowedOrigin = new URL(getR2Config().publicUrl).origin;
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

    if (!upstream.ok) {
      return NextResponse.json(
        { error: "Không tìm thấy ảnh khung trên kho lưu trữ." },
        { status: upstream.status === 404 ? 404 : 502 },
      );
    }

    const contentType = upstream.headers.get("content-type") ?? "";
    if (!ALLOWED_IMAGE_MIME_RE.test(contentType)) {
      return NextResponse.json(
        { error: "Định dạng ảnh không hợp lệ." },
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

    const buffer = await upstream.arrayBuffer();
    if (buffer.byteLength === 0 || buffer.byteLength > MAX_PROXY_BYTES) {
      return NextResponse.json(
        { error: "Dữ liệu ảnh không hợp lệ." },
        { status: 502 },
      );
    }

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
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
