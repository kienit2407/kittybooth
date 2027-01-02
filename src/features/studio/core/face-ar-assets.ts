"use client";

const corsBlockedOrigins = new Set<string>();

function getRemoteOrigin(src: string): string | null {
  if (!/^https?:\/\//i.test(src)) return null;
  try {
    return new URL(src).origin;
  } catch {
    return null;
  }
}

export function buildProxyAssetUrl(src: string): string {
  return `/api/v1/assets/proxy?url=${encodeURIComponent(src)}`;
}

export async function fetchAssetArrayBuffer(
  src: string,
  signal?: AbortSignal,
): Promise<ArrayBuffer> {
  const origin = getRemoteOrigin(src);
  if (!origin) {
    const res = await fetch(src, { signal });
    if (!res.ok) throw new Error(`Asset fetch failed (${res.status})`);
    return res.arrayBuffer();
  }

  if (!corsBlockedOrigins.has(origin)) {
    try {
      const res = await fetch(src, { mode: "cors", signal });
      if (res.ok) return res.arrayBuffer();
    } catch {
      corsBlockedOrigins.add(origin);
    }
  }

  const proxyRes = await fetch(buildProxyAssetUrl(src), { signal });
  if (!proxyRes.ok) {
    throw new Error(`Proxy asset fetch failed (${proxyRes.status})`);
  }
  return proxyRes.arrayBuffer();
}

export function loadCorsSafeImage(src: string): Promise<HTMLImageElement> {
  const load = (url: string, withCors: boolean) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      if (withCors) img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
      img.src = url;
    });

  const origin = getRemoteOrigin(src);
  if (!origin) return load(src, false);

  if (corsBlockedOrigins.has(origin)) {
    return load(buildProxyAssetUrl(src), false);
  }

  return load(src, true).catch(() => {
    corsBlockedOrigins.add(origin);
    return load(buildProxyAssetUrl(src), false);
  });
}
