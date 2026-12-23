"use client";

import { useCallback, useRef, useState } from "react";
import {
  DEFAULT_SLOT_TRANSFORM,
  type SnapGuide,
  type StickerLayer,
  type TextLayer,
} from "../../core/editor-types";
import {
  computeSnapPosition,
  convertDeltaToSlotPan,
  hitTestSlotNormalized,
  isPointInTrashZone,
} from "../../core/snap-math";
import type { StudioFrame } from "../../core/studio-types";
import { useEditorStore } from "../../hooks/useEditorStore";
import { deleteEditorLayerWithUndo } from "./editor-stage-undo";

type ActiveDrag =
  | {
      readonly kind: "layer-move";
      readonly layerKind: "text" | "sticker";
      readonly id: string;
      readonly startClientX: number;
      readonly startClientY: number;
      readonly startX: number;
      readonly startY: number;
    }
  | {
      readonly kind: "layer-transform";
      readonly layerKind: "text" | "sticker";
      readonly id: string;
      readonly centerX: number;
      readonly centerY: number;
      readonly startDist: number;
      readonly startAngle: number;
      readonly startScale: number;
      readonly startRotation: number;
    }
  | {
      readonly kind: "date-move";
      readonly startClientX: number;
      readonly startClientY: number;
      readonly startX: number;
      readonly startY: number;
    }
  | {
      readonly kind: "slot-pan";
      readonly slotIndex: number;
      readonly startClientX: number;
      readonly startClientY: number;
      readonly startPanX: number;
      readonly startPanY: number;
    };

export function useEditorStageGestures(params: {
  activeFrame: StudioFrame | null;
  stageRectRef: React.RefObject<HTMLDivElement | null>;
  trashRef: React.RefObject<HTMLDivElement | null>;
}) {
  const { activeFrame, stageRectRef, trashRef } = params;
  const [snapGuides, setSnapGuides] = useState<readonly SnapGuide[]>([]);
  const [draggingLayer, setDraggingLayer] = useState(false);
  const [overTrash, setOverTrash] = useState(false);

  const dragRef = useRef<ActiveDrag | null>(null);
  const pinchRef = useRef<{
    slotIndex: number;
    startDist: number;
    startAngle: number;
    startZoom: number;
    startRotation: number;
  } | null>(null);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(
    new Map(),
  );

  const startLayerDrag = useCallback(
    (
      e: React.PointerEvent,
      layerKind: "text" | "sticker",
      layer: TextLayer | StickerLayer,
    ) => {
      e.stopPropagation();
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      useEditorStore.getState().bringLayerToFront(layerKind, layer.id);
      dragRef.current = {
        kind: "layer-move",
        layerKind,
        id: layer.id,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startX: layer.x,
        startY: layer.y,
      };
      setDraggingLayer(true);
      setOverTrash(false);
    },
    [],
  );

  const startLayerTransform = useCallback(
    (
      e: React.PointerEvent,
      layerKind: "text" | "sticker",
      layer: TextLayer | StickerLayer,
    ) => {
      e.stopPropagation();
      const rect = stageRectRef.current?.getBoundingClientRect();
      if (!rect) return;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      const centerX = rect.left + layer.x * rect.width;
      const centerY = rect.top + layer.y * rect.height;
      const dx = e.clientX - centerX;
      const dy = e.clientY - centerY;
      dragRef.current = {
        kind: "layer-transform",
        layerKind,
        id: layer.id,
        centerX,
        centerY,
        startDist: Math.max(12, Math.hypot(dx, dy)),
        startAngle: Math.atan2(dy, dx),
        startScale: layer.scale,
        startRotation: layer.rotation,
      };
    },
    [stageRectRef],
  );

  const startDateStampDrag = useCallback(
    (e: React.PointerEvent) => {
      e.stopPropagation();
      const stageRect = stageRectRef.current?.getBoundingClientRect();
      if (!stageRect) return;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      const stamp = useEditorStore.getState().dateStamp;
      const elRect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const fallbackX = (elRect.left + elRect.width / 2 - stageRect.left) / stageRect.width;
      const fallbackY = (elRect.top + elRect.height / 2 - stageRect.top) / stageRect.height;
      const startX = typeof stamp.customX === "number" ? stamp.customX : fallbackX;
      const startY = typeof stamp.customY === "number" ? stamp.customY : fallbackY;
      useEditorStore.getState().setSelectedTarget({ kind: "date" });
      dragRef.current = {
        kind: "date-move",
        startClientX: e.clientX,
        startClientY: e.clientY,
        startX,
        startY,
      };
    },
    [stageRectRef],
  );

  const onStagePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = stageRectRef.current?.getBoundingClientRect();
      if (!rect || !activeFrame) return;

      if (activePointersRef.current.size === 1) {
        e.currentTarget.setPointerCapture(e.pointerId);
        activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const pts = Array.from(activePointersRef.current.values());
        const dx = pts[1]!.x - pts[0]!.x;
        const dy = pts[1]!.y - pts[0]!.y;
        const dist = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx);
        const sel = useEditorStore.getState().selectedTarget;
        const slotIndex = sel?.kind === "slot" ? sel.slotIndex : 0;
        const tr =
          useEditorStore.getState().slotTransforms[slotIndex] ??
          DEFAULT_SLOT_TRANSFORM;
        dragRef.current = null;
        pinchRef.current = {
          slotIndex,
          startDist: Math.max(10, dist),
          startAngle: angle,
          startZoom: tr.zoom,
          startRotation: tr.rotation,
        };
        return;
      }

      const hitSlot = hitTestSlotNormalized({
        normX: (e.clientX - rect.left) / rect.width,
        normY: (e.clientY - rect.top) / rect.height,
        slots: activeFrame.slots,
        canvasWidth: activeFrame.canvasWidth,
        canvasHeight: activeFrame.canvasHeight,
      });
      if (hitSlot === null) {
        useEditorStore.getState().setSelectedTarget(null);
        return;
      }

      e.currentTarget.setPointerCapture(e.pointerId);
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      useEditorStore.getState().setSelectedTarget({ kind: "slot", slotIndex: hitSlot });
      const tr =
        useEditorStore.getState().slotTransforms[hitSlot] ?? DEFAULT_SLOT_TRANSFORM;
      dragRef.current = {
        kind: "slot-pan",
        slotIndex: hitSlot,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startPanX: tr.panX,
        startPanY: tr.panY,
      };
    },
    [activeFrame, stageRectRef],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (dragRef.current && dragRef.current.kind !== "slot-pan") {
        e.stopPropagation();
      }
      if (activePointersRef.current.has(e.pointerId)) {
        activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      if (pinchRef.current && activePointersRef.current.size === 2) {
        const pts = Array.from(activePointersRef.current.values());
        const dx = pts[1]!.x - pts[0]!.x;
        const dy = pts[1]!.y - pts[0]!.y;
        const dist = Math.hypot(dx, dy);
        let deltaDeg = ((Math.atan2(dy, dx) - pinchRef.current.startAngle) * 180) / Math.PI;
        if (deltaDeg > 180) deltaDeg -= 360;
        if (deltaDeg < -180) deltaDeg += 360;
        useEditorStore.getState().updateSlotTransform(pinchRef.current.slotIndex, {
          zoom: pinchRef.current.startZoom * (dist / pinchRef.current.startDist),
          rotation: pinchRef.current.startRotation + deltaDeg,
        });
        return;
      }

      const drag = dragRef.current;
      const rect = stageRectRef.current?.getBoundingClientRect();
      if (!drag || !rect) return;

      if (drag.kind === "layer-move") {
        const snapped = computeSnapPosition({
          x: drag.startX + (e.clientX - drag.startClientX) / rect.width,
          y: drag.startY + (e.clientY - drag.startClientY) / rect.height,
        });
        setSnapGuides(snapped.guides);
        const store = useEditorStore.getState();
        if (drag.layerKind === "text") {
          store.updateTextLayer(drag.id, { x: snapped.x, y: snapped.y });
        } else {
          store.updateStickerLayer(drag.id, { x: snapped.x, y: snapped.y });
        }
        setOverTrash(
          isPointInTrashZone({
            clientX: e.clientX,
            clientY: e.clientY,
            trashRect: trashRef.current?.getBoundingClientRect() ?? null,
          }),
        );
      } else if (drag.kind === "layer-transform") {
        const dx = e.clientX - drag.centerX;
        const dy = e.clientY - drag.centerY;
        const nextScale = Number(
          Math.max(
            0.45,
            Math.min(2.6, drag.startScale * (Math.max(12, Math.hypot(dx, dy)) / drag.startDist)),
          ).toFixed(2),
        );
        const nextRotation = Math.round(
          drag.startRotation + ((Math.atan2(dy, dx) - drag.startAngle) * 180) / Math.PI,
        );
        const store = useEditorStore.getState();
        if (drag.layerKind === "text") {
          store.updateTextLayer(drag.id, { scale: nextScale, rotation: nextRotation });
        } else {
          store.updateStickerLayer(drag.id, { scale: nextScale, rotation: nextRotation });
        }
      } else if (drag.kind === "date-move") {
        const snapped = computeSnapPosition({
          x: drag.startX + (e.clientX - drag.startClientX) / rect.width,
          y: drag.startY + (e.clientY - drag.startClientY) / rect.height,
        });
        const clampedX = Math.max(0.08, Math.min(0.92, snapped.x));
        const clampedY = Math.max(0.03, Math.min(0.97, snapped.y));
        setSnapGuides(snapped.guides);
        useEditorStore.getState().updateDateStamp({
          customX: clampedX,
          customY: clampedY,
        });
      } else if (drag.kind === "slot-pan" && activeFrame) {
        const slot = activeFrame.slots[drag.slotIndex];
        if (!slot) return;
        const { dPanX, dPanY } = convertDeltaToSlotPan({
          dxPx: e.clientX - drag.startClientX,
          dyPx: e.clientY - drag.startClientY,
          slotWidthPx: slot.w * rect.width,
          slotHeightPx: slot.h * rect.height,
          slotRotationDeg: slot.rotation,
        });
        useEditorStore.getState().updateSlotTransform(drag.slotIndex, {
          panX: drag.startPanX + dPanX,
          panY: drag.startPanY + dPanY,
        });
      }
    },
    [activeFrame, stageRectRef, trashRef],
  );

  const onPointerEnd = useCallback(
    (e: React.PointerEvent) => {
      if (dragRef.current && dragRef.current.kind !== "slot-pan") {
        e.stopPropagation();
      }
      activePointersRef.current.delete(e.pointerId);
      if (activePointersRef.current.size < 2) pinchRef.current = null;

      const drag = dragRef.current;
      if (
        drag?.kind === "layer-move" &&
        e.type !== "pointercancel" &&
        e.type !== "lostpointercapture"
      ) {
        const inTrash = isPointInTrashZone({
          clientX: e.clientX,
          clientY: e.clientY,
          trashRect: trashRef.current?.getBoundingClientRect() ?? null,
        });
        if (inTrash) deleteEditorLayerWithUndo(drag.layerKind, drag.id);
      }

      dragRef.current = null;
      setSnapGuides([]);
      setDraggingLayer(false);
      setOverTrash(false);
    },
    [trashRef],
  );

  return {
    snapGuides,
    draggingLayer,
    overTrash,
    startLayerDrag,
    startLayerTransform,
    startDateStampDrag,
    deleteLayerWithUndo: deleteEditorLayerWithUndo,
    onStagePointerDown,
    onPointerMove,
    onPointerEnd,
  };
}
