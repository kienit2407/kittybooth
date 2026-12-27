"use client";

import { useMemo } from "react";
import { Group, Image as KonvaImage, Layer } from "react-konva";
import { computeBleedRect } from "@/features/admin/core/slot-math";
import type { FrameSlot } from "@/lib/frame-slot-schema";
import { getSamplePreviewCanvas } from "./sample-preview";

interface KonvaSampleLayerProps {
  slots: FrameSlot[];
  stageWidth: number;
  stageHeight: number;
  enabled: boolean;
}

export function KonvaSampleLayer({
  slots,
  stageWidth,
  stageHeight,
  enabled,
}: KonvaSampleLayerProps) {
  const sampleCanvases = useMemo(
    () => (enabled ? slots.map((s) => getSamplePreviewCanvas(s.index)) : []),
    [enabled, slots],
  );

  return (
    <Layer listening={false}>
      {enabled &&
        slots.map((slot, i) => {
          const bleed = computeBleedRect(slot, stageWidth, stageHeight);
          const sample = sampleCanvases[i];
          if (!sample) return null;

          const coverScale = Math.max(
            bleed.width / sample.width,
            bleed.height / sample.height,
          );
          const drawW = sample.width * coverScale;
          const drawH = sample.height * coverScale;

          return (
            <Group
              key={`sample-${slot.index}`}
              x={bleed.cx}
              y={bleed.cy}
              rotation={bleed.rotation}
              offsetX={bleed.width / 2}
              offsetY={bleed.height / 2}
              clipX={0}
              clipY={0}
              clipWidth={bleed.width}
              clipHeight={bleed.height}
            >
              <KonvaImage
                image={sample}
                x={(bleed.width - drawW) / 2}
                y={(bleed.height - drawH) / 2}
                width={drawW}
                height={drawH}
              />
            </Group>
          );
        })}
    </Layer>
  );
}
