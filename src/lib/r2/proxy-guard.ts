const ALLOWED_PATH_PREFIXES = [
  "/frames/",
  "/stickers/",
  "/poses/",
  "/accessories/",
  "/mediapipe/",
] as const;

export function validateProxyAssetUrl(
  rawUrl: string | null,
  allowedPublicOrigin: string,
): { ok: true; url: URL } | { ok: false; status: number; error: string } {
  if (!rawUrl || !rawUrl.trim()) {
    return { ok: false, status: 400, error: "Thiếu tham số url." };
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { ok: false, status: 400, error: "URL không hợp lệ." };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { ok: false, status: 400, error: "Giao thức URL không hợp lệ." };
  }

  if (parsed.origin !== allowedPublicOrigin) {
    return {
      ok: false,
      status: 403,
      error: "Nguồn ảnh không thuộc kho KittyBooth.",
    };
  }

  if (parsed.pathname.includes("..")) {
    return { ok: false, status: 400, error: "Đường dẫn ảnh không hợp lệ." };
  }

  const allowedPath = ALLOWED_PATH_PREFIXES.some((prefix) =>
    parsed.pathname.startsWith(prefix),
  );
  if (!allowedPath) {
    return {
      ok: false,
      status: 403,
      error: "Chỉ hỗ trợ tải khung, nhãn dán, mẫu dáng và phụ kiện.",
    };
  }

  return { ok: true, url: parsed };
}
