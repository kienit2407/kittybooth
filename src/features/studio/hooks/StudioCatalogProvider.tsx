"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { StudioDeepLinkParams } from "../core/studio-deeplink";
import { useStudioCatalog, type UseStudioCatalogResult } from "./useStudioCatalog";
import { useStickerCatalog, type UseStickerCatalogResult } from "./useStickerCatalog";

const FrameCatalogContext = createContext<UseStudioCatalogResult | null>(null);
const StickerCatalogContext = createContext<UseStickerCatalogResult | null>(null);

function StickerCatalogProvider({ children }: { children: ReactNode }) {
  const catalog = useStickerCatalog();
  return <StickerCatalogContext.Provider value={catalog}>{children}</StickerCatalogContext.Provider>;
}

// Mount once after draft restore, above both steps and viewport variants.
export function StudioCatalogProvider({ initialDeepLink, children }: {
  initialDeepLink?: StudioDeepLinkParams | null;
  children: ReactNode;
}) {
  const catalog = useStudioCatalog(initialDeepLink);
  return (
    <FrameCatalogContext.Provider value={catalog}>
      <StickerCatalogProvider>{children}</StickerCatalogProvider>
    </FrameCatalogContext.Provider>
  );
}

export function useSharedStudioCatalog(): UseStudioCatalogResult {
  const catalog = useContext(FrameCatalogContext);
  if (!catalog) throw new Error("StudioCatalogProvider is missing");
  return catalog;
}

export function useSharedStickerCatalog(): UseStickerCatalogResult {
  const catalog = useContext(StickerCatalogContext);
  if (!catalog) throw new Error("StudioCatalogProvider is missing");
  return catalog;
}
