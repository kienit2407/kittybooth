"use client";

import Lenis from "lenis";
import { useEffect } from "react";

/**
 * Mount strictly on long-scroll editorial pages (`/` Landing and `/gallery`).
 * Never mount on `/studio` or `/admin` so fixed 100dvh viewports, Konva canvases,
 * and Vaul bottom sheets keep native pointer/wheel handling untouched.
 */
export function SmoothScrollProvider() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.1,
      wheelMultiplier: 1,
      smoothWheel: true,
      autoRaf: true,
      prevent: (node) =>
        Boolean(
          node instanceof Element &&
            node.closest('[role="dialog"], [data-vaul-drawer], .kb-scroll-contain'),
        ),
    });

    const onAnchorClick = (event: MouseEvent) => {
      const targetEl = event.target as Element | null;
      const anchor = targetEl?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      const dest = document.querySelector(hash);
      if (!(dest instanceof HTMLElement)) return;
      event.preventDefault();
      lenis.scrollTo(dest, { offset: -84, duration: 1.15 });
    };

    document.addEventListener("click", onAnchorClick);

    return () => {
      document.removeEventListener("click", onAnchorClick);
      lenis.destroy();
    };
  }, []);

  return null;
}
