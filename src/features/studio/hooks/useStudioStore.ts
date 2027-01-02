"use client";

import { create } from "zustand";
import type { StudioStep } from "../core/editor-types";
import {
  cloneFaceArConfig,
  EMPTY_FACE_AR_CONFIG,
  hasActiveFaceAr,
  type FaceAccessoryZone,
  type ShotFaceArConfig,
} from "../core/face-ar-types";
import {
  resolveStudioDeepLink,
  type StudioDeepLinkParams,
} from "../core/studio-deeplink";
import {
  clampBeautyValue,
  computeTargetShotCount,
  DEFAULT_BEAUTY_SETTINGS,
  DEFAULT_TOOLBAR_SETTINGS,
  type BeautySettings,
  type CaptureFlowMode,
  type CaptureLayoutPresetId,
  type CaptureToolbarSettings,
  type RecordedVideoClip,
  type StudioFrame,
  type StudioShot,
} from "../core/studio-types";

function safeRevokeUrl(url: string | undefined | null): void {
  if (!url) return;
  try {
    URL.revokeObjectURL(url);
  } catch {
    // Ignore revoke errors
  }
}

export interface StudioState {
  studioStep: StudioStep;
  bootstrappedFrameId: number | null;
  bootstrappedDeepLinkKey: string | null;
  flowMode: CaptureFlowMode;
  layoutPreset: CaptureLayoutPresetId;
  shootExtra: boolean;
  extraShotBonus: number;
  activeFrame: StudioFrame | null;
  shots: StudioShot[];
  retakeSlotIndex: number | null;
  beauty: BeautySettings;
  faceAr: ShotFaceArConfig;
  toolbar: CaptureToolbarSettings;
  selectedPoseId: string | null;
  recordedClip: RecordedVideoClip | null;

  setStudioStep: (step: StudioStep) => void;
  markFrameBootstrapped: (frameId: number) => void;
  applyDeepLink: (params: StudioDeepLinkParams, key: string) => void;
  setFlowMode: (mode: CaptureFlowMode) => void;
  setLayoutPreset: (preset: CaptureLayoutPresetId) => void;
  setShootExtra: (enabled: boolean) => void;
  prepareShootMore: (neededTotal?: number) => void;
  setActiveFrame: (frame: StudioFrame | null, switchFlow?: boolean) => void;

  commitShot: (shot: StudioShot) => void;
  swapShotSlots: (slotA: number, slotB: number) => void;
  removeShot: (shotId: string, options?: { deferRevoke?: boolean }) => StudioShot | null;
  restoreShot: (shot: StudioShot) => void;
  revokeDetachedShot: (shot: StudioShot) => void;
  clearShots: () => void;
  setRetakeSlotIndex: (slotIndex: number | null) => void;

  setBeautyField: (field: keyof BeautySettings, value: number) => void;
  setBeautyPreset: (preset: BeautySettings) => void;
  resetBeauty: () => void;

  setFaceEffect: (slug: string | null, defaultIntensity?: number) => void;
  setFaceEffectIntensity: (intensity: number) => void;
  toggleFaceAccessory: (zone: FaceAccessoryZone, slug: string | null) => void;
  clearFaceAccessories: () => void;
  clearAllFaceAr: () => void;
  updateShotFaceAr: (shotId: string, config: ShotFaceArConfig | null) => void;
  applyFaceArToAllShots: (config: ShotFaceArConfig | null) => void;
  setShotPreview: (shotId: string, previewBlob: Blob | null) => void;

  updateToolbar: (patch: Partial<CaptureToolbarSettings>) => void;
  setSelectedPoseId: (poseId: string | null) => void;
  selectPoseGuide: (mode: CaptureToolbarSettings["poseGuide"], poseId?: string | null) => void;
  cycleTimer: () => void;

  setRecordedClip: (clip: RecordedVideoClip | null) => void;
  getTargetShotCount: () => number;
  getFirstEmptySlotIndex: () => number | null;
  getNextSlotIndex: () => number;
}

const TIMER_CYCLE = [3, 5, 10, 0] as const;

export const useStudioStore = create<StudioState>((set, get) => ({
  studioStep: "capture",
  bootstrappedFrameId: null,
  bootstrappedDeepLinkKey: null,
  flowMode: "shoot-first",
  layoutPreset: "1x4",
  shootExtra: false,
  extraShotBonus: 0,
  activeFrame: null,
  shots: [],
  retakeSlotIndex: null,
  beauty: { ...DEFAULT_BEAUTY_SETTINGS },
  faceAr: { ...EMPTY_FACE_AR_CONFIG, accessories: {} },
  toolbar: { ...DEFAULT_TOOLBAR_SETTINGS },
  selectedPoseId: null,
  recordedClip: null,

  setStudioStep(step) {
    set({ studioStep: step });
  },

  markFrameBootstrapped(frameId) {
    set({ bootstrappedFrameId: frameId });
  },

  applyDeepLink(params, key) {
    const resolved = resolveStudioDeepLink(params);
    set((state) => ({
      studioStep: "capture",
      bootstrappedDeepLinkKey: key,
      flowMode: resolved.flowMode,
      layoutPreset: resolved.layoutPreset,
      shootExtra: resolved.shootExtra,
      activeFrame: params.frameId === null ? null : state.activeFrame,
      retakeSlotIndex: null,
      selectedPoseId: null,
      toolbar: {
        ...state.toolbar,
        poseGuide: resolved.poseGuide,
        ghostOverlayEnabled: resolved.ghostOverlayEnabled,
      },
    }));
  },

  setFlowMode(mode) {
    set({ flowMode: mode, retakeSlotIndex: null });
  },

  setLayoutPreset(preset) {
    set({ layoutPreset: preset, extraShotBonus: 0, retakeSlotIndex: null });
  },

  setShootExtra(enabled) {
    set({ shootExtra: enabled, extraShotBonus: 0, retakeSlotIndex: null });
  },

  prepareShootMore(neededTotal) {
    set((state) => {
      const nextFlowMode = state.activeFrame ? "frame-first" : state.flowMode;
      const baseTarget = computeTargetShotCount({
        flowMode: nextFlowMode,
        layoutPreset: state.layoutPreset,
        shootExtra: state.shootExtra,
        activeFrame: state.activeFrame,
      });
      const currentTarget = baseTarget + state.extraShotBonus;
      const desiredTotal = Math.min(
        12,
        Math.max(neededTotal ?? 0, state.shots.length + 1, currentTarget),
      );
      const nextBonus = Math.max(0, desiredTotal - baseTarget);
      return {
        flowMode: nextFlowMode,
        extraShotBonus: nextBonus,
        retakeSlotIndex: null,
        studioStep: "capture",
      };
    });
  },

  setActiveFrame(frame, switchFlow = true) {
    set((state) => ({
      activeFrame: frame,
      flowMode: frame && switchFlow ? "frame-first" : state.flowMode,
      retakeSlotIndex: null,
    }));
  },

  commitShot(shot) {
    set((state) => {
      const existing = state.shots.find((s) => s.slotIndex === shot.slotIndex);
      if (existing) {
        if (existing.objectUrl !== shot.objectUrl) {
          safeRevokeUrl(existing.objectUrl);
        }
        if (
          existing.previewObjectUrl &&
          existing.previewObjectUrl !== shot.previewObjectUrl
        ) {
          safeRevokeUrl(existing.previewObjectUrl);
        }
      }

      const nextShots = existing
        ? state.shots.map((s) => (s.slotIndex === shot.slotIndex ? shot : s))
        : [...state.shots, shot].sort((a, b) => a.slotIndex - b.slotIndex);

      return {
        shots: nextShots,
        retakeSlotIndex:
          state.retakeSlotIndex === shot.slotIndex ? null : state.retakeSlotIndex,
      };
    });
  },

  swapShotSlots(slotA, slotB) {
    if (slotA === slotB) return;
    set((state) => {
      const nextShots = state.shots
        .map((shot) => {
          if (shot.slotIndex === slotA) return { ...shot, slotIndex: slotB };
          if (shot.slotIndex === slotB) return { ...shot, slotIndex: slotA };
          return shot;
        })
        .sort((a, b) => a.slotIndex - b.slotIndex);
      return { shots: nextShots };
    });
  },

  removeShot(shotId, options) {
    const current = get().shots.find((s) => s.id === shotId) ?? null;
    if (!current) return null;

    if (!options?.deferRevoke) {
      safeRevokeUrl(current.objectUrl);
      safeRevokeUrl(current.previewObjectUrl);
    }

    set((state) => ({
      shots: state.shots.filter((s) => s.id !== shotId),
      retakeSlotIndex:
        state.retakeSlotIndex === current.slotIndex ? null : state.retakeSlotIndex,
    }));
    return current;
  },

  restoreShot(shot) {
    set((state) => {
      if (state.shots.some((s) => s.slotIndex === shot.slotIndex)) {
        return state;
      }
      return {
        shots: [...state.shots, shot].sort((a, b) => a.slotIndex - b.slotIndex),
      };
    });
  },

  revokeDetachedShot(shot) {
    const stillPresent = get().shots.some((s) => s.id === shot.id);
    if (!stillPresent) {
      safeRevokeUrl(shot.objectUrl);
      safeRevokeUrl(shot.previewObjectUrl);
    }
  },

  clearShots() {
    for (const shot of get().shots) {
      safeRevokeUrl(shot.objectUrl);
      safeRevokeUrl(shot.previewObjectUrl);
    }
    const prevClip = get().recordedClip;
    if (prevClip) safeRevokeUrl(prevClip.objectUrl);
    set({ shots: [], retakeSlotIndex: null, recordedClip: null });
  },

  setRetakeSlotIndex(slotIndex) {
    set({ retakeSlotIndex: slotIndex });
  },

  setBeautyField(field, value) {
    set((state) => ({
      beauty: {
        ...state.beauty,
        [field]: clampBeautyValue(value),
      },
    }));
  },

  setBeautyPreset(preset) {
    set({
      beauty: {
        smooth: clampBeautyValue(preset.smooth),
        brighten: clampBeautyValue(preset.brighten),
        rosy: clampBeautyValue(preset.rosy),
      },
    });
  },

  resetBeauty() {
    set({ beauty: { smooth: 0, brighten: 0, rosy: 0 } });
  },

  setFaceEffect(slug, defaultIntensity) {
    set((state) => ({
      faceAr: {
        ...state.faceAr,
        effectSlug: slug,
        effectIntensity:
          slug === null
            ? state.faceAr.effectIntensity
            : clampBeautyValue(defaultIntensity ?? 75),
      },
    }));
  },

  setFaceEffectIntensity(intensity) {
    set((state) => ({
      faceAr: {
        ...state.faceAr,
        effectIntensity: clampBeautyValue(intensity),
      },
    }));
  },

  toggleFaceAccessory(zone, slug) {
    set((state) => {
      const current = state.faceAr.accessories[zone] ?? null;
      const nextSlug = current === slug ? null : slug;
      return {
        faceAr: {
          ...state.faceAr,
          accessories: {
            ...state.faceAr.accessories,
            [zone]: nextSlug,
          },
        },
      };
    });
  },

  clearFaceAccessories() {
    set((state) => ({
      faceAr: {
        ...state.faceAr,
        accessories: {},
      },
    }));
  },

  clearAllFaceAr() {
    set({
      faceAr: { ...EMPTY_FACE_AR_CONFIG, accessories: {} },
    });
  },

  updateShotFaceAr(shotId, config) {
    const normalized =
      config && hasActiveFaceAr(config) ? cloneFaceArConfig(config) : undefined;
    set((state) => ({
      shots: state.shots.map((shot) => {
        if (shot.id !== shotId) return shot;
        if (!normalized && shot.previewObjectUrl) {
          safeRevokeUrl(shot.previewObjectUrl);
          return {
            ...shot,
            faceAr: undefined,
            previewBlob: undefined,
            previewObjectUrl: undefined,
          };
        }
        return { ...shot, faceAr: normalized };
      }),
    }));
  },

  applyFaceArToAllShots(config) {
    const normalized =
      config && hasActiveFaceAr(config) ? cloneFaceArConfig(config) : undefined;
    set((state) => ({
      shots: state.shots.map((shot) => {
        if (!normalized && shot.previewObjectUrl) {
          safeRevokeUrl(shot.previewObjectUrl);
          return {
            ...shot,
            faceAr: undefined,
            previewBlob: undefined,
            previewObjectUrl: undefined,
          };
        }
        return {
          ...shot,
          faceAr: normalized ? cloneFaceArConfig(normalized) : undefined,
        };
      }),
    }));
  },

  setShotPreview(shotId, previewBlob) {
    set((state) => ({
      shots: state.shots.map((shot) => {
        if (shot.id !== shotId) return shot;
        if (shot.previewObjectUrl) {
          safeRevokeUrl(shot.previewObjectUrl);
        }
        if (!previewBlob) {
          return {
            ...shot,
            previewBlob: undefined,
            previewObjectUrl: undefined,
          };
        }
        return {
          ...shot,
          previewBlob,
          previewObjectUrl: URL.createObjectURL(previewBlob),
        };
      }),
    }));
  },

  updateToolbar(patch) {
    set((state) => ({
      toolbar: { ...state.toolbar, ...patch },
      ...(patch.poseGuide !== undefined && patch.poseGuide !== state.toolbar.poseGuide
        ? { selectedPoseId: null }
        : {}),
    }));
  },

  setSelectedPoseId(poseId) {
    set({ selectedPoseId: poseId });
  },

  selectPoseGuide(mode, poseId = null) {
    set((state) => ({
      selectedPoseId: mode === "off" ? null : poseId,
      toolbar: { ...state.toolbar, poseGuide: mode },
    }));
  },

  cycleTimer() {
    set((state) => {
      const idx = TIMER_CYCLE.indexOf(state.toolbar.timerSeconds);
      const next = TIMER_CYCLE[(idx + 1) % TIMER_CYCLE.length] ?? 3;
      return {
        toolbar: { ...state.toolbar, timerSeconds: next },
      };
    });
  },

  setRecordedClip(clip) {
    const prev = get().recordedClip;
    if (prev && prev.objectUrl !== clip?.objectUrl) {
      safeRevokeUrl(prev.objectUrl);
    }
    set({ recordedClip: clip });
  },

  getTargetShotCount() {
    const state = get();
    return (
      computeTargetShotCount({
        flowMode: state.flowMode,
        layoutPreset: state.layoutPreset,
        shootExtra: state.shootExtra,
        activeFrame: state.activeFrame,
      }) + state.extraShotBonus
    );
  },

  getFirstEmptySlotIndex() {
    const state = get();
    const target = state.getTargetShotCount();
    const occupied = new Set(state.shots.map((s) => s.slotIndex));
    for (let i = 0; i < target; i += 1) {
      if (!occupied.has(i)) return i;
    }
    return null;
  },

  getNextSlotIndex() {
    const state = get();
    if (state.retakeSlotIndex !== null) return state.retakeSlotIndex;
    const empty = state.getFirstEmptySlotIndex();
    if (empty !== null) return empty;
    return Math.max(0, state.getTargetShotCount() - 1);
  },
}));
