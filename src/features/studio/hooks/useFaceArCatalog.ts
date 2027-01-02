"use client";

import { useEffect } from "react";
import { create } from "zustand";
import type {
  FaceAccessoryItem,
  FaceEffectItem,
} from "../core/face-ar-types";
import { setMediapipeBaseUrl } from "../core/face-landmarker";

interface FaceArCatalogState {
  effects: FaceEffectItem[];
  accessories: FaceAccessoryItem[];
  mediapipeBaseUrl: string | null;
  loaded: boolean;
  loading: boolean;
  error: string | null;
  ensureLoaded: (force?: boolean) => Promise<void>;
}

let inFlightPromise: Promise<void> | null = null;

export const useFaceArCatalogStore = create<FaceArCatalogState>((set, get) => ({
  effects: [],
  accessories: [],
  mediapipeBaseUrl: null,
  loaded: false,
  loading: false,
  error: null,

  async ensureLoaded(force = false) {
    const state = get();
    if (state.loaded && !force) return;
    if (inFlightPromise && !force) return inFlightPromise;

    set({ loading: true, error: null });

    inFlightPromise = (async () => {
      try {
        const [fxRes, accRes] = await Promise.all([
          fetch("/api/v1/face-effects", { cache: "no-store" }),
          fetch("/api/v1/face-accessories", { cache: "no-store" }),
        ]);

        if (!fxRes.ok || !accRes.ok) {
          throw new Error("Không thể tải kho hiệu ứng & phụ kiện.");
        }

        const fxJson = (await fxRes.json()) as {
          data?: FaceEffectItem[];
          meta?: { mediapipeBaseUrl?: string | null };
        };
        const accJson = (await accRes.json()) as {
          data?: FaceAccessoryItem[];
          meta?: { mediapipeBaseUrl?: string | null };
        };

        const mpBase =
          fxJson.meta?.mediapipeBaseUrl ?? accJson.meta?.mediapipeBaseUrl ?? null;
        if (mpBase) setMediapipeBaseUrl(mpBase);

        set({
          effects: Array.isArray(fxJson.data) ? fxJson.data : [],
          accessories: Array.isArray(accJson.data) ? accJson.data : [],
          mediapipeBaseUrl: mpBase,
          loaded: true,
          loading: false,
          error: null,
        });
      } catch (err) {
        set({
          loading: false,
          error:
            err instanceof Error
              ? err.message
              : "Không thể tải danh sách hiệu ứng & phụ kiện.",
        });
      } finally {
        inFlightPromise = null;
      }
    })();

    return inFlightPromise;
  },
}));

export function useFaceArCatalog(enabled: boolean) {
  const effects = useFaceArCatalogStore((s) => s.effects);
  const accessories = useFaceArCatalogStore((s) => s.accessories);
  const mediapipeBaseUrl = useFaceArCatalogStore((s) => s.mediapipeBaseUrl);
  const loaded = useFaceArCatalogStore((s) => s.loaded);
  const loading = useFaceArCatalogStore((s) => s.loading);
  const error = useFaceArCatalogStore((s) => s.error);
  const ensureLoaded = useFaceArCatalogStore((s) => s.ensureLoaded);

  useEffect(() => {
    if (enabled && !loaded && !loading) {
      void ensureLoaded();
    }
  }, [enabled, loaded, loading, ensureLoaded]);

  return {
    effects,
    accessories,
    mediapipeBaseUrl,
    loaded,
    loading,
    error,
    ensureLoaded,
  };
}
