"use client";

import { useCallback, useEffect, useRef } from "react";
import { kittyToast } from "@/components/ui/KittyToast";
import {
  computeFillLightColor,
  type PoseGuideMode,
  type StudioShot,
} from "../../core/studio-types";
import { useCameraCapture } from "../../hooks/useCameraCapture";
import { useLeveler } from "../../hooks/useLeveler";
import { useStudioCatalog } from "../../hooks/useStudioCatalog";
import { useStudioStore } from "../../hooks/useStudioStore";
import { CameraViewfinder } from "../mobile/CameraViewfinder";
import { useMobileCaptureHandlers } from "../mobile/useMobileCaptureHandlers";
import { DesktopCaptureControlBar } from "./DesktopCaptureControlBar";
import { DesktopCaptureLeftPanel } from "./DesktopCaptureLeftPanel";
import { DesktopCaptureRightStrip } from "./DesktopCaptureRightStrip";
import { DesktopCaptureTopBar } from "./DesktopCaptureTopBar";

const POSE_CYCLE: readonly PoseGuideMode[] = ["off", "solo", "couple", "group"];

interface DesktopCaptureViewProps {
  initialFrameId?: number | null;
}

export function DesktopCaptureView({ initialFrameId }: DesktopCaptureViewProps) {
  const proceedingRef = useRef(false);
  const store = useStudioStore();
  const catalog = useStudioCatalog(initialFrameId);

  const handleShotCaptured = useCallback((shot: StudioShot) => {
    useStudioStore.getState().commitShot(shot);
  }, []);

  const handleRecordingNotice = useCallback(
    (message: string, tone: "info" | "success" | "error") => {
      kittyToast[tone]({ id: "bts-recording", title: message });
    },
    [],
  );

  const camera = useCameraCapture(handleShotCaptured, handleRecordingNotice);
  const leveler = useLeveler(store.toolbar.levelerEnabled);
  const handlers = useMobileCaptureHandlers(camera);

  const targetShotCount = store.getTargetShotCount();
  const activeSlotIndex = store.getNextSlotIndex();

  const fillColor = store.toolbar.fillLightEnabled
    ? computeFillLightColor(store.toolbar.fillLightWarmth)
    : undefined;

  const keyContextRef = useRef({ camera, handlers });
  keyContextRef.current = { camera, handlers };

  // Desktop keyboard shortcuts: Space to capture (only outside interactive controls), Esc to cancel countdown
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
      if (document.querySelector('[role="dialog"]')) return;

      const { camera: cam, handlers: h } = keyContextRef.current;

      if (e.code === "Escape" && cam.countdown !== null) {
        e.preventDefault();
        cam.cancelCountdown();
        return;
      }

      if (e.code === "Space" && !e.repeat) {
        const target = e.target as HTMLElement | null;
        if (
          target?.closest(
            'input, textarea, select, button, a, [contenteditable="true"], [role="button"], [role="switch"], [role="tab"], [role="slider"], [role="dialog"]',
          )
        ) {
          return;
        }
        if (
          cam.countdown !== null ||
          cam.isCapturing ||
          cam.status.kind === "requesting"
        ) {
          return;
        }
        e.preventDefault();
        h.handleShutterPress(useStudioStore.getState().getNextSlotIndex());
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleProceedEditor = () => {
    if (proceedingRef.current) return;
    proceedingRef.current = true;
    camera.cancelCountdown();
    void (async () => {
      try {
        if (camera.isRecording) {
          await camera.toggleRecording();
        }
        store.setStudioStep("editor");
      } finally {
        proceedingRef.current = false;
      }
    })();
  };

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[var(--kb-surface-studio)]">
      <input
        id="kb-mix-mode-upload"
        name="mixModeUpload"
        ref={handlers.fileInputRef}
        type="file"
        accept="image/*"
        multiple
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        onChange={(e) => {
          const picked = Array.from(e.target.files ?? []);
          e.target.value = "";
          void handlers.handleFilesSelected(picked);
        }}
      />

      <DesktopCaptureTopBar
        flowMode={store.flowMode}
        onChangeFlow={(mode) => store.setFlowMode(mode)}
        isRecording={camera.isRecording}
        recordingMs={camera.recordingMs}
        soundMuted={store.toolbar.soundMuted}
        onToggleSound={() =>
          store.updateToolbar({ soundMuted: !store.toolbar.soundMuted })
        }
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <DesktopCaptureLeftPanel
          flowMode={store.flowMode}
          layoutPreset={store.layoutPreset}
          shootExtra={store.shootExtra}
          activeFrame={store.activeFrame}
          ghostOpacity={store.toolbar.ghostOpacity}
          fillLightEnabled={store.toolbar.fillLightEnabled}
          fillLightWarmth={store.toolbar.fillLightWarmth}
          beauty={store.beauty}
          engineMode={camera.engineMode}
          catalog={catalog}
          onSelectLayout={store.setLayoutPreset}
          onToggleShootExtra={store.setShootExtra}
          onSelectFrame={handlers.handleSelectFrame}
          onChangeGhostOpacity={(ghostOpacity) => store.updateToolbar({ ghostOpacity })}
          onChangeFillWarmth={(fillLightWarmth) =>
            store.updateToolbar({ fillLightWarmth })
          }
          onChangeBeauty={store.setBeautyField}
          onResetBeauty={store.resetBeauty}
        />

        {/* Center Fullwidth Camera Stage */}
        <main className="flex min-w-0 flex-1 flex-col gap-3 p-4">
          <div
            style={
              fillColor
                ? {
                    backgroundColor: fillColor,
                    boxShadow: `0 0 32px ${fillColor}, inset 0 0 22px ${fillColor}`,
                  }
                : undefined
            }
            className={
              store.toolbar.fillLightEnabled
                ? "relative min-h-0 flex-1 rounded-[var(--kb-radius-bento)] p-4 transition-all duration-200"
                : "relative min-h-0 flex-1 rounded-[var(--kb-radius-bento)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-2 shadow-[var(--kb-shadow-soft)] transition-all duration-200"
            }
          >
            <CameraViewfinder
              videoRef={camera.videoRef}
              canvasRef={camera.canvasRef}
              status={camera.status}
              flowMode={store.flowMode}
              activeFrame={store.activeFrame}
              activeSlotIndex={activeSlotIndex}
              ghostOverlayEnabled={store.toolbar.ghostOverlayEnabled}
              ghostOpacity={store.toolbar.ghostOpacity}
              gridEnabled={store.toolbar.gridEnabled}
              poseGuide={store.toolbar.poseGuide}
              levelerEnabled={store.toolbar.levelerEnabled}
              levelerReading={leveler.reading}
              onRequestLevelerIOS={() => void leveler.requestIOSPermission()}
              countdown={camera.countdown}
              flashActive={camera.flashActive}
              onRequestCamera={() => void camera.startCamera()}
              onTriggerUpload={() => handlers.handleTriggerUpload()}
            />
          </div>

          <DesktopCaptureControlBar
            flowMode={store.flowMode}
            toolbar={store.toolbar}
            cameraReady={camera.status.kind === "ready"}
            isCapturing={camera.isCapturing}
            countdown={camera.countdown}
            canFlipCamera={camera.canFlipCamera}
            canRecordVideo={camera.canRecordVideo}
            isRecording={camera.isRecording}
            onShutterPress={() => handlers.handleShutterPress(activeSlotIndex)}
            onCancelCountdown={camera.cancelCountdown}
            onCycleTimer={() => store.cycleTimer()}
            onToggleMirror={() =>
              store.updateToolbar({ mirror: !store.toolbar.mirror })
            }
            onToggleGrid={() =>
              store.updateToolbar({ gridEnabled: !store.toolbar.gridEnabled })
            }
            onToggleFillLight={() =>
              store.updateToolbar({
                fillLightEnabled: !store.toolbar.fillLightEnabled,
              })
            }
            onCyclePoseGuide={() => {
              const idx = POSE_CYCLE.indexOf(store.toolbar.poseGuide);
              store.updateToolbar({
                poseGuide: POSE_CYCLE[(idx + 1) % POSE_CYCLE.length],
              });
            }}
            onToggleGhost={() =>
              store.updateToolbar({
                ghostOverlayEnabled: !store.toolbar.ghostOverlayEnabled,
              })
            }
            onToggleRecord={() => void camera.toggleRecording()}
            onFlipCamera={() => void camera.flipCamera()}
          />
        </main>

        <DesktopCaptureRightStrip
          shots={store.shots}
          targetShotCount={targetShotCount}
          activeSlotIndex={activeSlotIndex}
          retakeSlotIndex={store.retakeSlotIndex}
          recordedClip={store.recordedClip}
          onTriggerUpload={handlers.handleTriggerUpload}
          onSelectRetakeSlot={(idx) => {
            store.setRetakeSlotIndex(idx);
            kittyToast.info({
              id: "retake-slot",
              title: `Đang chọn chụp lại ô #${idx + 1}`,
              description: "Nhấn Space / CHỤP hoặc tải ảnh để thay thế ô này.",
            });
          }}
          onDeleteShot={handlers.handleDeleteShot}
          onDownloadClip={handlers.handleDownloadClip}
          onProceedEditor={handleProceedEditor}
        />
      </div>
    </div>
  );
}
