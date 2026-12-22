"use client";

import { useEffect, useState } from "react";
import { countCaptures, isIndexedDbAvailable } from "../core/gallery-db";

export const GALLERY_COUNT_EVENT = "kittybooth:gallery-count-updated";
export const GALLERY_EXTERNAL_SAVE_EVENT = "kittybooth:gallery-external-save";

export function notifyGalleryCountChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(GALLERY_COUNT_EVENT));
  }
}

export function notifyGalleryExternalSave(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(GALLERY_COUNT_EVENT));
    window.dispatchEvent(new Event(GALLERY_EXTERNAL_SAVE_EVENT));
  }
}

/**
 * Lightweight count-only hook for Landing Page CTA badges without hydrating blobs.
 */
export function useGalleryCount(): number | null {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = () => {
      if (!isIndexedDbAvailable()) {
        if (!cancelled) setCount(0);
        return;
      }
      void countCaptures()
        .then((n) => {
          if (!cancelled) setCount(n);
        })
        .catch(() => {
          if (!cancelled) setCount(0);
        });
    };

    load();
    window.addEventListener(GALLERY_COUNT_EVENT, load);
    return () => {
      cancelled = true;
      window.removeEventListener(GALLERY_COUNT_EVENT, load);
    };
  }, []);

  return count;
}
