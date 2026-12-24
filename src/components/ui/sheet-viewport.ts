"use client";

import { useEffect, useState, type RefObject } from "react";

export type SheetViewport = { layoutHeight: number; visibleHeight: number; bottom: number; keyboard: boolean };

export function computeSheetViewport(layoutHeight: number, visibleHeight: number, offsetTop: number, editable: boolean, wasKeyboard: boolean, scale = 1, restingHeight = layoutHeight): SheetViewport {
  const keyboard = Math.abs(scale - 1) < 0.05 && (editable || wasKeyboard) && Math.max(layoutHeight, restingHeight) - visibleHeight > 100;
  return {
    layoutHeight,
    visibleHeight: keyboard ? Math.max(1, Math.min(layoutHeight, visibleHeight)) : layoutHeight,
    bottom: keyboard ? Math.max(0, layoutHeight - visibleHeight - offsetTop) : 0,
    keyboard,
  };
}

export function sheetSnapHeights(viewport: SheetViewport, collapsed: number, expanded: number): [number, number] {
  const h = viewport.visibleHeight;
  if (viewport.keyboard) return [Math.max(1, Math.floor(h * 0.75)), Math.max(2, h - 8)];
  return [Math.max(1, Math.round(h * collapsed)), Math.max(2, Math.round(h * expanded))];
}

function isEditable(el: Element | null): el is HTMLElement {
  return el instanceof HTMLElement && el.matches('textarea, input:not([type="range"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="button"]):not([type="hidden"]), [contenteditable="true"]');
}

export function useSheetViewport(open: boolean, content: RefObject<HTMLDivElement | null>) {
  const [viewport, setViewport] = useState<SheetViewport | null>(null);
  useEffect(() => {
    if (!open) { setViewport(null); return; }
    const vv = window.visualViewport;
    let frame = 0;
    let wasKeyboard = false;
    let restingHeight = window.innerHeight;
    let previousWidth = window.innerWidth;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const active = document.activeElement;
        const editable = isEditable(active) && !!content.current?.contains(active);
        if (previousWidth !== window.innerWidth) {
          restingHeight = window.innerHeight;
          previousWidth = window.innerWidth;
        }
        if (!editable && !wasKeyboard) restingHeight = window.innerHeight;
        const next = computeSheetViewport(window.innerHeight, vv?.height ?? window.innerHeight, vv?.offsetTop ?? 0, editable, wasKeyboard, vv?.scale ?? 1, restingHeight);
        wasKeyboard = next.keyboard;
        if (!next.keyboard) restingHeight = window.innerHeight;
        setViewport(prev => prev && Object.keys(next).every(k => prev[k as keyof SheetViewport] === next[k as keyof SheetViewport]) ? prev : next);
      });
    };
    update();
    window.addEventListener("resize", update);
    vv?.addEventListener("resize", update);
    vv?.addEventListener("scroll", update);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", update);
      vv?.removeEventListener("resize", update);
      vv?.removeEventListener("scroll", update);
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
    };
  }, [open, content]);
  useEffect(() => {
    if (!open || !viewport?.keyboard) return;
    const frame = requestAnimationFrame(() => {
      const active = document.activeElement;
      const scroller = content.current?.querySelector<HTMLElement>("[data-kb-sheet-scroll]");
      if (!isEditable(active) || !scroller?.contains(active)) return;
      const bounds = scroller.getBoundingClientRect();
      const field = active.getBoundingClientRect();
      if (field.bottom > bounds.bottom - 12) scroller.scrollTop += field.bottom - bounds.bottom + 12;
      else if (field.top < bounds.top + 12) scroller.scrollTop -= bounds.top + 12 - field.top;
    });
    return () => cancelAnimationFrame(frame);
  }, [open, viewport, content]);
  return viewport;
}
