"use client";

import type Konva from "konva";
import { useEffect, useRef } from "react";
import { Circle, Group, Layer, Rect, Text, Transformer } from "react-konva";
import {
  konvaRectToNormalized,
  normalizedToKonvaRect,
} from "@/features/admin/core/slot-math";
import type { FrameSlot } from "@/lib/frame-slot-schema";

interface KonvaSlotsLayerProps {
  slots: FrameSlot[];
  stageWidth: number;
  stageHeight: number;
  selectedIndex: number | null;
  previewSample: boolean;
  onSelectSlot: (index: number | null) => void;
  onChangeSlot: (index: number, next: FrameSlot) => void;
}

export function KonvaSlotsLayer({
  slots,
  stageWidth,
  stageHeight,
  selectedIndex,
  previewSample,
  onSelectSlot,
  onChangeSlot,
}: KonvaSlotsLayerProps) {
  const transformerRef = useRef<Konva.Transformer | null>(null);
  const nodeRefs = useRef<Map<number, Konva.Group>>(new Map());

  useEffect(() => {
    const tr = transformerRef.current;
    if (!tr) return;

    const target =
      selectedIndex !== null ? nodeRefs.current.get(selectedIndex) : undefined;
    tr.nodes(target ? [target] : []);
    tr.getLayer()?.batchDraw();
  }, [selectedIndex, slots, stageWidth, stageHeight]);

  function commitNodeTransform(index: number) {
    const node = nodeRefs.current.get(index);
    if (!node) return;

    const nextW = Math.max(12, node.width() * Math.abs(node.scaleX()));
    const nextH = Math.max(12, node.height() * Math.abs(node.scaleY()));

    const normalized = konvaRectToNormalized(
      {
        cx: node.x(),
        cy: node.y(),
        width: nextW,
        height: nextH,
        rotation: node.rotation(),
      },
      stageWidth,
      stageHeight,
      index,
    );

    const clamped = normalizedToKonvaRect(normalized, stageWidth, stageHeight);
    node.scaleX(1);
    node.scaleY(1);
    node.width(clamped.width);
    node.height(clamped.height);
    node.offsetX(clamped.width / 2);
    node.offsetY(clamped.height / 2);
    node.position({ x: clamped.cx, y: clamped.cy });
    node.rotation(clamped.rotation);
    node.getLayer()?.batchDraw();

    onChangeSlot(index, normalized);
  }

  return (
    <Layer>
      {slots.map((slot) => {
        const rect = normalizedToKonvaRect(slot, stageWidth, stageHeight);
        const selected = selectedIndex === slot.index;
        const fill = selected
          ? previewSample
            ? "rgba(238, 108, 127, 0.14)"
            : "rgba(238, 108, 127, 0.30)"
          : previewSample
            ? "rgba(58, 118, 184, 0.08)"
            : "rgba(58, 118, 184, 0.22)";

        return (
          <Group
            key={`slot-${slot.index}`}
            ref={(node) => {
              if (node) nodeRefs.current.set(slot.index, node);
              else nodeRefs.current.delete(slot.index);
            }}
            x={rect.cx}
            y={rect.cy}
            width={rect.width}
            height={rect.height}
            offsetX={rect.width / 2}
            offsetY={rect.height / 2}
            rotation={rect.rotation}
            draggable
            onDragStart={() => onSelectSlot(slot.index)}
            onClick={() => onSelectSlot(slot.index)}
            onTap={() => onSelectSlot(slot.index)}
            onDragEnd={() => commitNodeTransform(slot.index)}
            onTransformEnd={() => commitNodeTransform(slot.index)}
          >
            <Rect
              width={rect.width}
              height={rect.height}
              fill={fill}
              stroke={selected ? "#cc4c61" : "#3a76b8"}
              strokeWidth={selected ? 2.5 : 1.75}
              dash={selected ? undefined : [6, 4]}
              cornerRadius={4}
            />
            <Circle
              x={rect.width / 2}
              y={rect.height / 2}
              radius={3}
              fill={selected ? "#cc4c61" : "#3a76b8"}
              listening={false}
            />
            <Rect
              x={6}
              y={6}
              width={34}
              height={22}
              cornerRadius={8}
              fill={selected ? "#cc4c61" : "#352824"}
              opacity={0.9}
              listening={false}
            />
            <Text
              x={6}
              y={10}
              width={34}
              align="center"
              text={`#${slot.index + 1}`}
              fontSize={12}
              fontStyle="bold"
              fill="#fffdfa"
              listening={false}
            />
          </Group>
        );
      })}

      <Transformer
        ref={transformerRef}
        rotateEnabled
        flipEnabled={false}
        keepRatio={false}
        borderStroke="#cc4c61"
        borderStrokeWidth={2}
        anchorStroke="#cc4c61"
        anchorFill="#fffdfa"
        anchorSize={10}
        anchorCornerRadius={3}
        rotateAnchorOffset={22}
        boundBoxFunc={(oldBox, newBox) =>
          Math.abs(newBox.width) < 16 || Math.abs(newBox.height) < 16
            ? oldBox
            : newBox
        }
      />
    </Layer>
  );
}
