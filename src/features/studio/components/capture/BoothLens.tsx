"use client";

import type { Booth } from "../../hooks/useCaptureBooth";
import { CameraViewfinder } from "../../views/mobile/CameraViewfinder";

export function BoothLens({ booth }: { booth: Booth }) {
  const { camera, files, leveler, store, slot } = booth;
  const t = store.toolbar;
  return (
    <div className="booth-lens" data-fill-light={t.fillLightEnabled}>
      <CameraViewfinder
        videoRef={camera.videoRef}
        canvasRef={camera.canvasRef}
        status={camera.status}
        flowMode={store.flowMode}
        activeFrame={booth.frame ?? null}
        activeSlotIndex={slot}
        ghostOverlayEnabled={t.ghostOverlayEnabled}
        ghostOpacity={t.ghostOpacity}
        onToggleGhost={(ghostOverlayEnabled) =>
          store.updateToolbar({ ghostOverlayEnabled })
        }
        onChangeGhostOpacity={(ghostOpacity) =>
          store.updateToolbar({ ghostOpacity })
        }
        gridEnabled={t.gridEnabled}
        poseGuide={t.poseGuide}
        selectedPoseId={store.selectedPoseId}
        onSelectPoseId={store.setSelectedPoseId}
        onOpenPosePicker={() => booth.open("pose")}
        onDismissPose={() => store.selectPoseGuide("off")}
        levelerEnabled={t.levelerEnabled}
        levelerReading={leveler.reading}
        onRequestLevelerIOS={() => void leveler.requestIOSPermission()}
        countdown={camera.countdown}
        flashActive={camera.flashActive}
        onRequestCamera={booth.sequence.start}
        onCancelCameraRequest={booth.camera.cancelCameraRequest}
        onTriggerUpload={() => files.handleTriggerUpload()}
      />
    </div>
  );
}
