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

function loadHtmlImage(
  src: string,
  withCors: boolean,
): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (withCors) img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Không thể nạp ảnh: ${src}`));
    img.src = src;
  });
}

function isRemoteHttpUrl(src: string): boolean {
  return /^https?:\/\//i.test(src);
}

/**
 * Loads an image safely for Canvas 2D export without tainting.
 * Tries direct CORS load first; if blocked by R2 CORS mismatch (e.g. www vs apex,
 * preview domain) or iOS Safari CORS cache poisoning, falls back transparently
 * to the same-origin `/api/v1/assets/proxy` endpoint.
 */
async function loadCanvasSafeImage(src: string): Promise<HTMLImageElement> {
  if (!isRemoteHttpUrl(src)) {
    return loadHtmlImage(src, false);
  }
  try {
    return await loadHtmlImage(src, true);
  } catch {
    const proxyUrl = `/api/v1/assets/proxy?url=${encodeURIComponent(src)}`;
    return loadHtmlImage(proxyUrl, false);
  }
}

export interface EditorAssetsState {
  readonly frameImage: HTMLImageElement | null;
  readonly frameLoading: boolean;
  readonly frameCorsError: boolean;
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
  const [assetsVersion, setAssetsVersion] = useState(0);

  const shotCacheRef = useRef<Map<string, { url: string; item: LoadedImageSource }>>(
    new Map(),
  );
  const stickerCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());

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

  // 1. Load active raw PNG frame with CORS enabled
  useEffect(() => {
    if (!activeFrame?.imageUrl) {
      setFrameImage(null);
      setFrameLoading(false);
      setFrameCorsError(false);
      return;
    }

    let cancelled = false;
    setFrameLoading(true);
    setFrameCorsError(false);

    loadCanvasSafeImage(activeFrame.imageUrl)
      .then((img) => {
        if (cancelled) return;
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
  }, [activeFrame?.imageUrl]);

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

  // 3. Load active sticker SVG/PNG URLs with CORS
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

  // 4. Actively load Vietnamese Google Fonts used by text layers + listen to loadingdone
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
    shotImagesById,
    stickerImagesByUrl: stickerCacheRef.current,
    assetsVersion,
    resolveCanvasFont,
  };
}
