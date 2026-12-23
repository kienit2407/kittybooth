"use client";

import { create } from "zustand";
import { clampFilterIntensity } from "../core/color-filters";
import { reconcileSlotAssignments, swapSlotRecords } from "../core/editor-slot-ops";
import {
  clampSlotTransform,
  createDefaultDateStamp,
  DEFAULT_BASIC_BG,
  DEFAULT_SLOT_TRANSFORM,
  type BasicFrameBackground,
  type ColorFilterId,
  type DateStampConfig,
  type EditorFontId,
  type SelectedEditorTarget,
  type SlotTransform,
  type StickerCatalogItem,
  type StickerLayer,
  type TextLayer,
} from "../core/editor-types";
import type { StudioShot } from "../core/studio-types";

function makeLayerId(prefix: "txt" | "stk"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export interface EditorState {
  slotAssignments: Record<number, string>;
  slotTransforms: Record<number, SlotTransform>;
  basicBg: BasicFrameBackground;
  activeFilterId: ColorFilterId;
  filterIntensity: number;
  textLayers: TextLayer[];
  stickerLayers: StickerLayer[];
  dateStamp: DateStampConfig;
  selectedTarget: SelectedEditorTarget;
  nextZIndex: number;

  syncSlotsWithShots: (slotCount: number, shots: readonly StudioShot[]) => void;
  assignShotToSlot: (slotIndex: number, shotId: string) => void;
  swapSlots: (slotA: number, slotB: number) => void;
  updateSlotTransform: (slotIndex: number, patch: Partial<SlotTransform>) => void;
  resetSlotTransform: (slotIndex: number) => void;
  setBasicBg: (patch: Partial<BasicFrameBackground>) => void;
  setFilter: (filterId: ColorFilterId) => void;
  setFilterIntensity: (intensity: number) => void;
  addTextLayer: (params?: {
    text?: string;
    fontId?: EditorFontId;
    color?: string;
    bgColor?: string | null;
  }) => string;
  updateTextLayer: (id: string, patch: Partial<Omit<TextLayer, "id">>) => void;
  removeTextLayer: (id: string) => void;
  addStickerLayer: (item: StickerCatalogItem) => string;
  updateStickerLayer: (id: string, patch: Partial<Omit<StickerLayer, "id">>) => void;
  removeStickerLayer: (id: string) => void;
  bringLayerToFront: (kind: "text" | "sticker", id: string) => void;
  updateDateStamp: (patch: Partial<DateStampConfig>) => void;
  setSelectedTarget: (target: SelectedEditorTarget) => void;
  resetEditor: () => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  slotAssignments: {},
  slotTransforms: {},
  basicBg: { ...DEFAULT_BASIC_BG },
  activeFilterId: "original",
  filterIntensity: 85,
  textLayers: [],
  stickerLayers: [],
  dateStamp: createDefaultDateStamp(),
  selectedTarget: { kind: "slot", slotIndex: 0 },
  nextZIndex: 1,

  syncSlotsWithShots(slotCount, shots) {
    set((state) =>
      reconcileSlotAssignments({
        slotCount,
        shots,
        currentAssignments: state.slotAssignments,
        currentTransforms: state.slotTransforms,
        selectedTarget: state.selectedTarget,
      }),
    );
  },

  assignShotToSlot(slotIndex, shotId) {
    set((state) => ({
      slotAssignments: { ...state.slotAssignments, [slotIndex]: shotId },
      slotTransforms: {
        ...state.slotTransforms,
        [slotIndex]: { ...DEFAULT_SLOT_TRANSFORM },
      },
      selectedTarget: { kind: "slot", slotIndex },
    }));
  },

  swapSlots(slotA, slotB) {
    if (slotA === slotB) return;
    set((state) => ({
      ...swapSlotRecords({
        slotA,
        slotB,
        currentAssignments: state.slotAssignments,
        currentTransforms: state.slotTransforms,
      }),
      selectedTarget: { kind: "slot", slotIndex: slotB },
    }));
  },

  updateSlotTransform(slotIndex, patch) {
    set((state) => ({
      slotTransforms: {
        ...state.slotTransforms,
        [slotIndex]: clampSlotTransform({
          ...(state.slotTransforms[slotIndex] ?? DEFAULT_SLOT_TRANSFORM),
          ...patch,
        }),
      },
    }));
  },

  resetSlotTransform(slotIndex) {
    set((state) => ({
      slotTransforms: {
        ...state.slotTransforms,
        [slotIndex]: { ...DEFAULT_SLOT_TRANSFORM },
      },
    }));
  },

  setBasicBg(patch) {
    set((state) => ({ basicBg: { ...state.basicBg, ...patch } }));
  },

  setFilter(filterId) {
    set((state) => ({
      activeFilterId: filterId,
      filterIntensity:
        filterId === "original"
          ? 0
          : state.activeFilterId === "original" || state.filterIntensity === 0
            ? 85
            : state.filterIntensity,
    }));
  },

  setFilterIntensity(intensity) {
    set({ filterIntensity: clampFilterIntensity(intensity) });
  },

  addTextLayer(params) {
    const id = makeLayerId("txt");
    const offset = ((get().textLayers.length % 4) - 1.5) * 0.04;
    const layer: TextLayer = {
      id,
      text: params?.text?.trim() || "KittyBooth ♡",
      fontId: params?.fontId ?? "be-vietnam-pro",
      color: params?.color ?? "#352824",
      bgColor: params?.bgColor ?? "#FFF6D6",
      x: 0.5,
      y: Math.max(0.18, Math.min(0.84, 0.5 + offset)),
      scale: 1,
      rotation: 0,
      zIndex: get().nextZIndex,
    };
    set((state) => ({
      textLayers: [...state.textLayers, layer],
      nextZIndex: state.nextZIndex + 1,
      selectedTarget: { kind: "text", id },
    }));
    return id;
  },

  updateTextLayer(id, patch) {
    set((state) => ({
      textLayers: state.textLayers.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));
  },

  removeTextLayer(id) {
    set((state) => ({
      textLayers: state.textLayers.filter((l) => l.id !== id),
      selectedTarget:
        state.selectedTarget?.kind === "text" && state.selectedTarget.id === id
          ? null
          : state.selectedTarget,
    }));
  },

  addStickerLayer(item) {
    const id = makeLayerId("stk");
    const step = get().stickerLayers.length % 5;
    const layer: StickerLayer = {
      id,
      stickerId: item.id,
      name: item.name,
      imageUrl: item.imageUrl,
      x: 0.38 + (step % 3) * 0.12,
      y: 0.36 + Math.floor(step / 3) * 0.14,
      scale: 1,
      rotation: 0,
      zIndex: get().nextZIndex,
    };
    set((state) => ({
      stickerLayers: [...state.stickerLayers, layer],
      nextZIndex: state.nextZIndex + 1,
      selectedTarget: { kind: "sticker", id },
    }));
    return id;
  },

  updateStickerLayer(id, patch) {
    set((state) => ({
      stickerLayers: state.stickerLayers.map((l) =>
        l.id === id ? { ...l, ...patch } : l,
      ),
    }));
  },

  removeStickerLayer(id) {
    set((state) => ({
      stickerLayers: state.stickerLayers.filter((l) => l.id !== id),
      selectedTarget:
        state.selectedTarget?.kind === "sticker" && state.selectedTarget.id === id
          ? null
          : state.selectedTarget,
    }));
  },

  bringLayerToFront(kind, id) {
    set((state) => {
      const z = state.nextZIndex;
      return kind === "text"
        ? {
            textLayers: state.textLayers.map((l) =>
              l.id === id ? { ...l, zIndex: z } : l,
            ),
            nextZIndex: z + 1,
            selectedTarget: { kind: "text", id },
          }
        : {
            stickerLayers: state.stickerLayers.map((l) =>
              l.id === id ? { ...l, zIndex: z } : l,
            ),
            nextZIndex: z + 1,
            selectedTarget: { kind: "sticker", id },
          };
    });
  },

  updateDateStamp(patch) {
    set((state) => {
      const resetCustomPos =
        patch.corner !== undefined &&
        patch.customX === undefined &&
        patch.customY === undefined;
      return {
        dateStamp: {
          ...state.dateStamp,
          ...patch,
          ...(resetCustomPos ? { customX: null, customY: null } : {}),
        },
      };
    });
  },

  setSelectedTarget(target) {
    set({ selectedTarget: target });
  },

  resetEditor() {
    set({
      slotAssignments: {},
      slotTransforms: {},
      basicBg: { ...DEFAULT_BASIC_BG },
      activeFilterId: "original",
      filterIntensity: 85,
      textLayers: [],
      stickerLayers: [],
      dateStamp: createDefaultDateStamp(),
      selectedTarget: { kind: "slot", slotIndex: 0 },
      nextZIndex: 1,
    });
  },
}));
