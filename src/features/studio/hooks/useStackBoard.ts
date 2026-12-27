"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { StackPhysics } from "../core/stack/stack-physics";
import type { StackPhotoSpec } from "../core/stack/stack-geometry";
import { cleanStackLayout, readStackLayout, writeStackLayout } from "../core/stack/stack-state";

interface PointerGesture {
  id: string; pointerId: number; startX: number; startY: number;
  x: number; y: number; t: number; vx: number; vy: number; moved: boolean;
  held: boolean; holdTimer: number | null;
}

export function useStackBoard(specs: readonly StackPhotoSpec[], allIds: readonly string[] | null) {
  const board = useRef<HTMLDivElement>(null);
  const physics = useRef<StackPhysics | null>(null);
  const elements = useRef(new Map<string, HTMLButtonElement>());
  const layout = useRef(readStackLayout());
  const lastSaved = useRef("");
  const [paused, setPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [selected, setSelected] = useState<string | null>(null);
  const [pinned, setPinned] = useState<ReadonlySet<string>>(new Set());
  const [storageError, setStorageError] = useState(false);
  const gesture = useRef<PointerGesture | null>(null);
  const pendingTap = useRef<string | null>(null);
  const lastPointerAt = useRef(-Infinity);
  const clearGesture = useCallback(() => {
    const g = gesture.current;
    if (g?.holdTimer != null) window.clearTimeout(g.holdTimer);
    gesture.current = null;
  }, []);
  const lastSpecs = useRef(specs);
  lastSpecs.current = specs;
  const idsKey = allIds?.join("|") ?? null;
  const specsKey = specs.map(s => `${s.id}:${s.ratio}`).join("|");

  const persist = useCallback(() => {
    if (physics.current) layout.current = { ...layout.current, ...physics.current.snapshot() };
    const serialized = JSON.stringify(layout.current);
    if (lastSaved.current === serialized) return;
    try { writeStackLayout(layout.current); lastSaved.current = serialized; setStorageError(false); }
    catch { setStorageError(true); }
  }, []);

  const render = useCallback(() => {
    physics.current?.photos.forEach((p, id) => {
      const el = elements.current.get(id);
      if (!el) return;
      el.style.width = `${p.w}px`;
      el.style.height = `${p.h}px`;
      el.style.transform = `translate3d(${p.body.position.x - p.w / 2}px,${p.body.position.y - p.h / 2}px,0) rotate(${p.body.angle}rad)`;
      el.style.zIndex = String(p.z);
      el.style.visibility = "visible";
      el.dataset.x = String(p.body.position.x);
      el.dataset.y = String(p.body.position.y);
      el.dataset.angle = String(p.body.angle);
    });
  }, []);

  useEffect(() => {
    const container = board.current;
    if (!container) return;
    let previousW = 0, previousH = 0;
    function rebuild() {
      if (!container) return;
      const w = container.clientWidth, h = container.clientHeight;
      if (w < 30 || h < 30 || (w === previousW && h === previousH)) return;
      if (physics.current) {
        layout.current = { ...layout.current, ...physics.current.snapshot() };
        physics.current.destroy();
      }
      previousW = w; previousH = h;
      clearGesture();
      physics.current = new StackPhysics(w, h, lastSpecs.current, layout.current);
      setPinned(new Set([...physics.current.photos].filter(([, p]) => p.pin).map(([id]) => id)));
      render();
    }
    const observer = new ResizeObserver(rebuild);
    observer.observe(container); rebuild();
    return () => {
      observer.disconnect();
      persist();
      physics.current?.destroy();
      physics.current = null;
      clearGesture();
    };
  }, [specsKey, persist, render, clearGesture]);

  useEffect(() => {
    if (allIds === null) return;
    layout.current = cleanStackLayout(layout.current, allIds);
    persist();
    // IDs string ensures this only runs when the gallery actually changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey, persist]);

  useEffect(() => {
    if (paused) { persist(); render(); return; }
    let raf = 0, last = 0, accumulator = 0, lastSave = 0;
    const step = (now: number) => {
      if (document.hidden) { raf = 0; return; }
      if (!last) last = now;
      accumulator += Math.min(50, now - last);
      last = now;
      if (!paused) {
        let n = 0;
        while (accumulator >= 1000 / 60 && n++ < 3) {
          physics.current?.update();
          accumulator -= 1000 / 60;
        }
        render();
        if (now - lastSave > 600 && physics.current) { persist(); lastSave = now; }
      } else accumulator = 0;
      raf = requestAnimationFrame(step);
    };
    const visibility = () => {
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; persist(); }
      else if (!raf) { last = 0; accumulator = 0; raf = requestAnimationFrame(step); }
    };
    const hide = () => persist();
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", hide);
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", hide);
    };
  }, [paused, render, persist]);

  function point(e: ReactPointerEvent) {
    const rect = board.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left - board.current!.clientLeft, y: e.clientY - rect.top - board.current!.clientTop };
  }

  function togglePin(id: string) {
    const pin = physics.current?.togglePin(id);
    if (pin === undefined) return;
    setPinned(prev => { const next = new Set(prev); if (pin) next.add(id); else next.delete(id); return next; });
    render(); persist();
  }

  function down(id: string, e: ReactPointerEvent<HTMLButtonElement>) {
    if (e.button !== 0 || gesture.current || !physics.current) return;
    e.preventDefault();
    pendingTap.current = null;
    lastPointerAt.current = performance.now();
    e.currentTarget.focus({ preventScroll: true });
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = point(e);
    const g: PointerGesture = { id, pointerId: e.pointerId, startX: p.x, startY: p.y, x: p.x, y: p.y,
      t: performance.now(), vx: 0, vy: 0, moved: false, held: false, holdTimer: null };
    gesture.current = g;
    g.holdTimer = window.setTimeout(() => {
      if (gesture.current !== g || g.moved || document.hidden) return;
      g.held = true;
      togglePin(id);
    }, 450);
    setSelected(id);
    physics.current.raise(id);
    render();
  }

  function move(e: ReactPointerEvent<HTMLButtonElement>) {
    const g = gesture.current;
    if (!g || g.pointerId !== e.pointerId || g.held) return;
    const p = point(e), now = performance.now();
    if (!g.moved && Math.hypot(p.x - g.startX, p.y - g.startY) >= 5) {
      g.moved = true;
      if (g.holdTimer !== null) { window.clearTimeout(g.holdTimer); g.holdTimer = null; }
      if (!paused) physics.current?.grab(g.id, { x: g.startX, y: g.startY });
    }
    if (g.moved && !paused) {
      physics.current?.move(p);
      const dt = Math.max(8, now - g.t);
      g.vx = g.vx * 0.35 + (p.x - g.x) / dt * 16.67 * 0.65;
      g.vy = g.vy * 0.35 + (p.y - g.y) / dt * 16.67 * 0.65;
    }
    Object.assign(g, { x: p.x, y: p.y, t: now });
  }

  function up(e: ReactPointerEvent<HTMLButtonElement>, cancel = false) {
    const g = gesture.current;
    if (!g || g.pointerId !== e.pointerId) return;
    clearGesture();
    lastPointerAt.current = performance.now();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    const fresh = performance.now() - g.t < 90;
    physics.current?.endDrag(!paused && !cancel && g.moved && fresh ? { x: g.vx, y: g.vy } : undefined);
    if (!cancel && !g.moved && !g.held) pendingTap.current = g.id;
    persist();
  }

  // Open on the resulting click, never on pointer-up: a newly mounted dialog
  // must not receive the compatibility click from the same gesture.
  function consumeTap(id: string, detail: number) {
    const tapped = pendingTap.current === id;
    pendingTap.current = null;
    return tapped || (detail === 0 && performance.now() - lastPointerAt.current > 1000);
  }

  return { board, elements, physics, selected, setSelected, pinned, paused, setPaused, storageError,
    down, move, up, consumeTap, togglePin, persist, render };
}
