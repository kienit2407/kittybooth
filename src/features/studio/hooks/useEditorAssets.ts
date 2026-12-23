"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { LoadedImageSource } from "../core/canvas-renderer";
import {
  EDITOR_FONT_OPTIONS,
  type EditorFontId,
  type StickerLayer,
  type TextLayer,
} from "../core/editor-types";
import type { StudioFrame, StudioShot } from "../core/studio-types";

const IMAGE_LOAD_TIMEOUT_MS = 12_000;
const MAX_CACHED_FRAMES = 24;

/**
 * Remembers remote origins (e.g. R2 public bucket missing www origin CORS) that
 * already rejected anonymous CORS in this session so subsequent frame clicks go
 * straight to the fast same-origin Edge proxy without double-downloading.
 */
const corsBlockedOrigins = new Set<string>();

function getRemoteOrigin(src: string): string | null {
  if (!/^https?:\/\//i.test(src)) return null;
  try {
    return new URL(src).origin;
  } catch {
    return null;
  }
}

function loadHtmlImage(
  src: string,
  withCors: boolean,
  timeoutMs = IMAGE_LOAD_TIMEOUT_MS,
): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    let settled = false;
    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      img.onload = null;
      img.onerror = null;
      img.src = "";
      reject(new Error(`Hết thời gian nạp ảnh: ${src}`));
    }, timeoutMs);

    const finish = (cb: () => void) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cb();
    };

    if (withCors) img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => finish(() => resolve(img));
    img.onerror = () => finish(() => reject(new Error(`Không thể nạp ảnh: ${src}`)));
    img.src = src;
  });
}

function buildProxyUrl(src: string, attempt = 0): string {
  const base = `/api/v1/assets/proxy?url=${encodeURIComponent(src)}`;
  return attempt > 0 ? `${base}&r=${attempt}` : base;
}

/**
 * Loads an image safely for Canvas 2D export without tainting.
 * Uses direct CORS when supported; remembers blocked origins and switches straight
 * to the same-origin Edge proxy with 1 automatic retry & hard timeout so loading
 * can never hang indefinitely.
 */
async function loadCanvasSafeImage(src: string): Promise<HTMLImageElement> {
  const origin = getRemoteOrigin(src);
  if (!origin) {
    return loadHtmlImage(src, false);
  }

  if (!corsBlockedOrigins.has(origin)) {
    try {
      return await loadHtmlImage(src, true, 8000);
    } catch {
      corsBlockedOrigins.add(origin);
    }
  }

  try {
    return await loadHtmlImage(buildProxyUrl(src, 0), false);
  } catch {
    return loadHtmlImage(buildProxyUrl(src, 1), false);
  }
}

export interface EditorAssetsState {
  readonly frameImage: HTMLImageElement | null;
  readonly frameLoading: boolean;
  readonly frameCorsError: boolean;
  readonly retryFrameLoad: () => void;
  readonly shotImagesById: ReadonlyMap<string, LoadedImageSource>;
  readonly stickerImagesByUrl: ReadonlyMap<string, HTMLImageElement>;
  readonly assetsVersion: number;
  readonly resolveCanvasFont: (fontId: EditorFontId) => string;
}

export function useEditorAssets(params: {
  activeFrame: StudioFrame | null;
  shots: readonly StudioShot[];
  stickerLayers: readonly StickerLayer[];
  textLayers: readonly TextLayer[];
}): EditorAssetsState {
  const { activeFrame, shots, stickerLayers, textLayers } = params;

  const [frameImage, setFrameImage] = useState<HTMLImageElement | null>(null);
  const [frameLoading, setFrameLoading] = useState(false);
  const [frameCorsError, setFrameCorsError] = useState(false);
  const [frameRetrySeq, setFrameRetrySeq] = useState(0);
  const [assetsVersion, setAssetsVersion] = useState(0);

  const frameCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const shotCacheRef = useRef<Map<string, { url: string; item: LoadedImageSource }>>(
    new Map(),
  );
  const stickerCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());

  const retryFrameLoad = useCallback(() => {
    const url = activeFrame?.imageUrl;
    if (url) frameCacheRef.current.delete(url);
    setFrameRetrySeq((n) => n + 1);
  }, [activeFrame?.imageUrl]);

  const resolveCanvasFont = useCallback((fontId: EditorFontId): string => {
    const option =
      EDITOR_FONT_OPTIONS.find((item) => item.id === fontId) ??
      EDITOR_FONT_OPTIONS[0]!;
    if (typeof window === "undefined") {
      return `"${option.label}", ${option.fallbackFamily}`;
    }
    const fontRoot =
      document.getElementById("kb-studio-font-root") ?? document.documentElement;
    const resolved = window
      .getComputedStyle(fontRoot)
      .getPropertyValue(option.cssVar)
      .trim();
    return resolved
      ? `${resolved}, ${option.fallbackFamily}`
      : `"${option.label}", ${option.fallbackFamily}`;
  }, []);

  // 1. Load active raw PNG frame cleanly (clear previous frame immediately to avoid aspect stretch)
  useEffect(() => {
    const imageUrl = activeFrame?.imageUrl;
    if (!imageUrl) {
      setFrameImage(null);
      setFrameLoading(false);
      setFrameCorsError(false);
      return;
    }

    const cached = frameCacheRef.current.get(imageUrl);
    if (cached && cached.complete && cached.naturalWidth > 0) {
      setFrameImage(cached);
      setFrameLoading(false);
      setFrameCorsError(false);
      setAssetsVersion((v) => v + 1);
      return;
    }

    let cancelled = false;
    // Drop previous frame image immediately so switching 4-slot -> 6-slot never stretches the old PNG.
    setFrameImage(null);
    setFrameLoading(true);
    setFrameCorsError(false);

    loadCanvasSafeImage(imageUrl)
      .then((img) => {
        if (cancelled) return;
        if (frameCacheRef.current.size >= MAX_CACHED_FRAMES) {
          const oldestKey = frameCacheRef.current.keys().next().value;
          if (oldestKey) frameCacheRef.current.delete(oldestKey);
        }
        frameCacheRef.current.set(imageUrl, img);
        setFrameImage(img);
        setFrameLoading(false);
        setAssetsVersion((v) => v + 1);
      })
      .catch(() => {
        if (cancelled) return;
        setFrameImage(null);
        setFrameLoading(false);
        setFrameCorsError(true);
        setAssetsVersion((v) => v + 1);
      });

    return () => {
      cancelled = true;
    };
  }, [activeFrame?.imageUrl, frameRetrySeq]);

  // 2. Load shot object URLs into cached HTMLImageElements
  useEffect(() => {
    let cancelled = false;
    const validIds = new Set(shots.map((s) => s.id));
    let removedAny = false;
    for (const key of shotCacheRef.current.keys()) {
      if (!validIds.has(key)) {
        shotCacheRef.current.delete(key);
        removedAny = true;
      }
    }

    const pending = shots.filter((shot) => {
      const cached = shotCacheRef.current.get(shot.id);
      return !cached || cached.url !== shot.objectUrl;
    });

    if (pending.length === 0) {
      if (removedAny) setAssetsVersion((v) => v + 1);
      return;
    }

    Promise.all(
      pending.map((shot) =>
        loadHtmlImage(shot.objectUrl, false)
          .then((img) => {
            if (cancelled) return;
            shotCacheRef.current.set(shot.id, {
              url: shot.objectUrl,
              item: {
                source: img,
                width: img.naturalWidth || shot.width || 1000,
                height: img.naturalHeight || shot.height || 1000,
              },
            });
          })
          .catch(() => {
            // Skip broken object URL cleanly
          }),
      ),
    ).then(() => {
      if (!cancelled) setAssetsVersion((v) => v + 1);
    });

    return () => {
      cancelled = true;
    };
  }, [shots]);

  // 3. Load active sticker SVG/PNG URLs with CORS / Edge proxy fallback
  useEffect(() => {
    let cancelled = false;
    const uniqueUrls = Array.from(new Set(stickerLayers.map((l) => l.imageUrl)));
    const pending = uniqueUrls.filter((url) => !stickerCacheRef.current.has(url));
    if (pending.length === 0) return;

    Promise.all(
      pending.map((url) =>
        loadCanvasSafeImage(url)
          .then((img) => {
            if (!cancelled) stickerCacheRef.current.set(url, img);
          })
          .catch(() => {
            // Ignore failing sticker asset without breaking render
          }),
      ),
    ).then(() => {
      if (!cancelled) setAssetsVersion((v) => v + 1);
    });

    return () => {
      cancelled = true;
    };
  }, [stickerLayers]);

  // 4. Actively load Vietnamese fonts used by text layers + listen to loadingdone
  const activeFontKey = Array.from(new Set(textLayers.map((l) => l.fontId)))
    .sort()
    .join(",");

  useEffect(() => {
    if (typeof document === "undefined" || !("fonts" in document)) return;
    let cancelled = false;
    const bump = () => {
      if (!cancelled) setAssetsVersion((v) => v + 1);
    };

    document.fonts.addEventListener("loadingdone", bump);

    const fontIds = activeFontKey
      ? (activeFontKey.split(",") as EditorFontId[])
      : [];
    const loads = fontIds.map((fontId) => {
      const opt = EDITOR_FONT_OPTIONS.find((item) => item.id === fontId);
      const weight = opt?.weight ?? 700;
      const family = resolveCanvasFont(fontId);
      return document.fonts
        .load(`${weight} 28px ${family}`, "Tiếng Việt Đđ Ăă Ơơ Ưư")
        .catch(() => []);
    });

    if (loads.length > 0) {
      void Promise.all(loads).then(bump);
    }

    return () => {
      cancelled = true;
      document.fonts.removeEventListener("loadingdone", bump);
    };
  }, [activeFontKey, resolveCanvasFont]);

  const shotImagesById = useMemo(() => {
    void assetsVersion;
    const map = new Map<string, LoadedImageSource>();
    for (const [id, entry] of shotCacheRef.current.entries()) {
      map.set(id, entry.item);
    }
    return map;
  }, [assetsVersion]);

  return {
    frameImage,
    frameLoading,
    frameCorsError,
    retryFrameLoad,
    shotImagesById,
    stickerImagesByUrl: stickerCacheRef.current,
    assetsVersion,
    resolveCanvasFont,
  };
}
