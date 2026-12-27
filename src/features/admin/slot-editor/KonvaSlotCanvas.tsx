"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Image as KonvaImage, Layer, Stage } from "react-konva";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import type { FrameSlot } from "@/lib/frame-slot-schema";
import { KonvaSampleLayer } from "./KonvaSampleLayer";
import { KonvaSlotsLayer } from "./KonvaSlotsLayer";
import { useFrameImage } from "./useFrameImage";

export interface KonvaSlotCanvasProps {
  imageUrl: string;
  canvasWidth: number;
  canvasHeight: number;
  slots: FrameSlot[];
  selectedIndex: number | null;
  previewSample: boolean;
  onSelectSlot: (index: number | null) => void;
  onChangeSlot: (index: number, next: FrameSlot) => void;
  onCorsWarningChange: (corsBlocked: boolean) => void;
}

export function KonvaSlotCanvas({
  imageUrl,
  canvasWidth,
  canvasHeight,
  slots,
  selectedIndex,
  previewSample,
  onSelectSlot,
  onChangeSlot,
  onCorsWarningChange,
}: KonvaSlotCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerSize, setContainerSize] = useState({ width: 520, height: 640 });
  const [retryKey, setRetryKey] = useState(0);
  const imageState = useFrameImage(imageUrl, retryKey);

  useEffect(() => {
    onCorsWarningChange(
      imageState.status === "loaded" && imageState.corsBlocked,
    );
  }, [imageState, onCorsWarningChange]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      setContainerSize({
        width: Math.max(260, Math.floor(rect.width)),
        height: Math.max(360, Math.min(720, Math.floor(window.innerHeight - 210))),
      });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  const stageSize = useMemo(() => {
    const aspect = Math.max(0.1, canvasWidth / Math.max(1, canvasHeight));
    const maxW = containerSize.width - 24;
    const maxH = containerSize.height - 24;
    let width = maxW;
    let height = width / aspect;

    if (height > maxH) {
      height = maxH;
      width = height * aspect;
    }

    return {
      width: Math.max(180, Math.round(width)),
      height: Math.max(180, Math.round(height)),
    };
  }, [canvasWidth, canvasHeight, containerSize]);

  return (
    <div
      ref={containerRef}
      className="flex min-h-[440px] w-full flex-col items-center justify-center rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-paper-grid)]/70 p-3 shadow-[var(--kb-shadow-soft)]"
    >
      {imageState.status === "error" ? (
        <div
          role="alert"
          className="flex max-w-sm flex-col items-center rounded-[var(--kb-radius-tile)] border-2 border-[var(--kb-danger)]/35 bg-[var(--kb-surface-card)] p-6 text-center"
        >
          <p className="text-sm font-black text-[var(--kb-ink-deep)]">
            Không tải được ảnh khung PNG từ R2
          </p>
          <p className="mt-1 text-xs font-semibold text-[var(--kb-ink-soft)]">
            Kiểm tra lại URL khung ảnh hoặc cấu hình kết nối R2 rồi thử lại.
          </p>
          <div className="mt-4">
            <KittyButton
              size="sm"
              variant="butter"
              leftIcon={<RetryActionIcon className="h-4 w-4" />}
              onClick={() => setRetryKey((k) => k + 1)}
            >
              Tải lại ảnh PNG
            </KittyButton>
          </div>
        </div>
      ) : (
        <div
          className="kb-checkerboard relative overflow-hidden rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line-strong)] shadow-[0_14px_28px_-18px_rgba(35,25,22,0.35)]"
          style={{ width: stageSize.width, height: stageSize.height }}
        >
          <Stage
            width={stageSize.width}
            height={stageSize.height}
            onMouseDown={(e) => {
              if (e.target === e.target.getStage()) onSelectSlot(null);
            }}
            onTouchStart={(e) => {
              if (e.target === e.target.getStage()) onSelectSlot(null);
            }}
          >
            <KonvaSampleLayer
              slots={slots}
              stageWidth={stageSize.width}
              stageHeight={stageSize.height}
              enabled={previewSample}
            />

            <Layer listening={false}>
              {imageState.status === "loaded" && (
                <KonvaImage
                  image={imageState.image}
                  width={stageSize.width}
                  height={stageSize.height}
                />
              )}
            </Layer>

            <KonvaSlotsLayer
              slots={slots}
              stageWidth={stageSize.width}
              stageHeight={stageSize.height}
              selectedIndex={selectedIndex}
              previewSample={previewSample}
              onSelectSlot={onSelectSlot}
              onChangeSlot={onChangeSlot}
            />
          </Stage>
        </div>
      )}

      <p className="kb-tabular mt-2.5 text-center text-xs font-bold text-[var(--kb-ink-soft)]">
        Canvas gốc: {canvasWidth}×{canvasHeight}px · Hiển thị:{" "}
        {stageSize.width}×{stageSize.height}px · Kéo, chỉnh góc hoặc xoay bằng
        tay cầm tròn phía trên ô ảnh.
      </p>
    </div>
  );
}
