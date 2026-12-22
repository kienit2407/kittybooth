"use client";

import { useEffect, useState } from "react";

export type FrameImageState =
  | { status: "loading"; image: null; corsBlocked: false }
  | { status: "loaded"; image: HTMLImageElement; corsBlocked: boolean }
  | { status: "error"; image: null; corsBlocked: false };

export function useFrameImage(url: string | null, retryKey: number): FrameImageState {
  const [state, setState] = useState<FrameImageState>({
    status: "loading",
    image: null,
    corsBlocked: false,
  });

  useEffect(() => {
    if (!url) {
      setState({ status: "error", image: null, corsBlocked: false });
      return;
    }

    let cancelled = false;
    setState({ status: "loading", image: null, corsBlocked: false });

    const corsImg = new window.Image();
    corsImg.crossOrigin = "anonymous";

    corsImg.onload = () => {
      if (cancelled) return;
      setState({ status: "loaded", image: corsImg, corsBlocked: false });
    };

    corsImg.onerror = () => {
      if (cancelled) return;
      const fallbackImg = new window.Image();
      fallbackImg.onload = () => {
        if (cancelled) return;
        setState({ status: "loaded", image: fallbackImg, corsBlocked: true });
      };
      fallbackImg.onerror = () => {
        if (cancelled) return;
        setState({ status: "error", image: null, corsBlocked: false });
      };
      fallbackImg.src = url;
    };

    corsImg.src = url;

    return () => {
      cancelled = true;
    };
  }, [url, retryKey]);

  return state;
}
