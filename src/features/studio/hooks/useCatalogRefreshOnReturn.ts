"use client";

import { useEffect, useRef } from "react";

/** Refresh catalog metadata on tab return without polling or disrupting a capture. */
export function useCatalogRefreshOnReturn(refresh: () => void) {
  const current = useRef(refresh);
  current.current = refresh;
  useEffect(() => {
    let last = 0;
    const onVisible = () => {
      if (document.visibilityState !== "visible" || Date.now() - last < 500) return;
      last = Date.now();
      current.current();
    };
    const onPageShow = (event: PageTransitionEvent) => { if (event.persisted) onVisible(); };
    window.addEventListener("focus", onVisible);
    window.addEventListener("pageshow", onPageShow);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("focus", onVisible);
      window.removeEventListener("pageshow", onPageShow);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
}
