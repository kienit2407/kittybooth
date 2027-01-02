"use client";

import type { LoadedImageSource } from "./canvas-renderer";
import { Face3dAccessoryRenderer } from "./face-3d-renderer";
import {
  faceArConfigSignature,
  hasActiveFaceAr,
  type FaceAccessoryItem,
  type FaceEffectItem,
  type ShotFaceArConfig,
} from "./face-ar-types";
import { detectImageFacesCached } from "./face-landmarker";
import { BeautyCanvasRenderer } from "./webgl-beauty";

let sharedWarpRenderer: BeautyCanvasRenderer | null = null;
let shared3dRenderer: Face3dAccessoryRenderer | null = null;
const processedCache = new Map<string, HTMLCanvasElement>();

function getStaticWarpRenderer(): BeautyCanvasRenderer {
  if (!sharedWarpRenderer) {
    const c = document.createElement("canvas");
    sharedWarpRenderer = new BeautyCanvasRenderer(c);
  }
  return sharedWarpRenderer;
}

function getStatic3dRenderer(): Face3dAccessoryRenderer {
  if (!shared3dRenderer) {
    shared3dRenderer = new Face3dAccessoryRenderer();
  }
  return shared3dRenderer;
}

export function resolveActiveAccessoriesForConfig(
  config: ShotFaceArConfig | null | undefined,
  catalog: readonly FaceAccessoryItem[],
): FaceAccessoryItem[] {
  if (!config?.accessories) return [];
  const slugs = new Set(
    Object.values(config.accessories).filter(
      (s): s is string => typeof s === "string" && s.length > 0,
    ),
  );
  if (slugs.size === 0) return [];
  return catalog.filter((item) => slugs.has(item.slug));
}

export function resolveActiveEffectForConfig(
  config: ShotFaceArConfig | null | undefined,
  catalog: readonly FaceEffectItem[],
): FaceEffectItem | null {
  if (!config?.effectSlug || config.effectIntensity <= 0) return null;
  return catalog.find((item) => item.slug === config.effectSlug) ?? null;
}

export async function processShotWithFaceAr(params: {
  shotId: string;
  source: HTMLImageElement | HTMLCanvasElement;
  width: number;
  height: number;
  config: ShotFaceArConfig | null | undefined;
  effectsCatalog: readonly FaceEffectItem[];
  accessoriesCatalog: readonly FaceAccessoryItem[];
}): Promise<LoadedImageSource> {
  const { shotId, source, width, height, config, effectsCatalog, accessoriesCatalog } =
    params;

  if (!config || !hasActiveFaceAr(config)) {
    return { source, width, height };
  }

  const effect = resolveActiveEffectForConfig(config, effectsCatalog);
  const accessories = resolveActiveAccessoriesForConfig(config, accessoriesCatalog);
  if (!effect && accessories.length === 0) {
    return { source, width, height };
  }

  const sig = `${shotId}::${faceArConfigSignature(config)}`;
  const cached = processedCache.get(sig);
  if (cached && cached.width === width && cached.height === height) {
    return { source: cached, width, height };
  }

  const faces = await detectImageFacesCached(shotId, source);
  if (faces.length === 0) {
    return { source, width, height };
  }

  const outCanvas = document.createElement("canvas");
  outCanvas.width = width;
  outCanvas.height = height;
  const ctx = outCanvas.getContext("2d");
  if (!ctx) return { source, width, height };

  if (effect) {
    const warper = getStaticWarpRenderer();
    warper.render(
      source,
      { smooth: 0, brighten: 0, rosy: 0 },
      false,
      {
        warpParams: effect.shaderParams,
        warpIntensity: config.effectIntensity,
        faces,
      },
    );
    ctx.drawImage(warper.canvasElement, 0, 0, width, height);
  } else {
    ctx.drawImage(source, 0, 0, width, height);
  }

  if (accessories.length > 0) {
    const r3d = getStatic3dRenderer();
    await r3d.ensureInitialized();
    await Promise.allSettled(accessories.map((acc) => r3d.preloadAccessory(acc)));
    const arCanvas = r3d.render(width, height, faces, accessories);
    if (arCanvas) {
      ctx.drawImage(arCanvas, 0, 0, width, height);
    }
  }

  if (processedCache.size >= 36) {
    const oldest = processedCache.keys().next().value;
    if (oldest) processedCache.delete(oldest);
  }
  processedCache.set(sig, outCanvas);
  return { source: outCanvas, width, height };
}

export function clearProcessedShotCache(shotId?: string): void {
  if (!shotId) {
    processedCache.clear();
    return;
  }
  for (const key of processedCache.keys()) {
    if (key.startsWith(`${shotId}::`)) processedCache.delete(key);
  }
}
