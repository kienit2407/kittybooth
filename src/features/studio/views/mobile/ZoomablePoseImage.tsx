"use client";

import { useRef, useState } from "react";
import { ZoomInPoseIcon } from "@/components/icons/ZoomInPoseIcon";
import { ZoomOutPoseIcon } from "@/components/icons/ZoomOutPoseIcon";

interface ZoomablePoseImageProps {
  src: string;
  alt: string;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3.5;

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

/**
 * Interactive pinch-to-zoom, wheel-zoom, double-tap & drag-to-pan viewer
 * for inspecting individual cells inside multi-cut pose reference images.
 */
export function ZoomablePoseImage({ src, alt }: ZoomablePoseImageProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);
  const panStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const applyZoom = (nextZoom: number) => {
    const clamped = clamp(Number(nextZoom.toFixed(2)), MIN_ZOOM, MAX_ZOOM);
    setZoom(clamped);
    if (clamped <= 1.01) {
      setPan({ x: 0, y: 0 });
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1]!.x - pts[0]!.x, pts[1]!.y - pts[0]!.y);
      pinchStartRef.current = { dist: Math.max(10, dist), zoom };
      panStartRef.current = null;
      return;
    }

    if (zoom > 1) {
      panStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        panX: pan.x,
        panY: pan.y,
      };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1]!.x - pts[0]!.x, pts[1]!.y - pts[0]!.y);
      applyZoom(pinchStartRef.current.zoom * (dist / pinchStartRef.current.dist));
      return;
    }

    if (panStartRef.current && zoom > 1) {
      const dx = e.clientX - panStartRef.current.x;
      const dy = e.clientY - panStartRef.current.y;
      const maxOffset = (zoom - 1) * 180;
      setPan({
        x: clamp(panStartRef.current.panX + dx, -maxOffset, maxOffset),
        y: clamp(panStartRef.current.panY + dy, -maxOffset, maxOffset),
      });
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) pinchStartRef.current = null;
    if (pointersRef.current.size === 0) panStartRef.current = null;
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onLostPointerCapture={handlePointerEnd}
      onWheel={(e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.14 : 0.88;
        applyZoom(zoom * factor);
      }}
      onDoubleClick={() => applyZoom(zoom > 1.2 ? 1 : 2.2)}
      className="relative flex h-[min(58dvh,460px)] w-full touch-none items-center justify-center overflow-hidden rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3 select-none"
      style={{ cursor: zoom > 1 ? "grab" : "zoom-in" }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="max-h-full max-w-full rounded-[var(--kb-radius-sm)] object-contain shadow-[var(--kb-print-shadow)] transition-transform duration-75"
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
        }}
      />

      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute right-2.5 bottom-2.5 flex items-center gap-1 rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]/92 p-1 shadow-xs backdrop-blur-xs"
      >
        <button
          type="button"
          aria-label="Thu nhỏ ảnh"
          disabled={zoom <= MIN_ZOOM}
          onClick={() => applyZoom(zoom - 0.35)}
          className="flex size-7 cursor-pointer items-center justify-center rounded-full text-[var(--kb-ink-deep)] hover:bg-[var(--kb-paper-grid)] disabled:opacity-40"
        >
          <ZoomOutPoseIcon className="size-3.5" />
        </button>
        <button
          type="button"
          aria-label="Đặt lại tỉ lệ 100%"
          onClick={() => applyZoom(1)}
          className="kb-tabular flex h-7 min-w-11 cursor-pointer items-center justify-center rounded-full px-1.5 text-[11px] leading-none font-black text-[var(--kb-ink-deep)] hover:bg-[var(--kb-paper-grid)]"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          aria-label="Phóng to ảnh"
          disabled={zoom >= MAX_ZOOM}
          onClick={() => applyZoom(zoom + 0.35)}
          className="flex size-7 cursor-pointer items-center justify-center rounded-full text-[var(--kb-ink-deep)] hover:bg-[var(--kb-paper-grid)] disabled:opacity-40"
        >
          <ZoomInPoseIcon className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
