"use client";

import { useRef, useState } from "react";
import { kittyToast } from "@/components/ui/KittyToast";
import { boothPrint } from "../core/booth-layout";
import { useBoothSequence } from "./useBoothSequence";
import { useCameraCapture } from "./useCameraCapture";
import { useLeveler } from "./useLeveler";
import { useShotFiles } from "./useShotFiles";
import { useStudioCatalog } from "./useStudioCatalog";
import { useStudioStore } from "./useStudioStore";

type Panel = "frame" | "layout" | "tools" | "beauty" | null;
export type Booth = ReturnType<typeof useCaptureBooth>;

export function useCaptureBooth(initialFrameId?: number | null) {
  const [panel, open] = useState<Panel>(null);
  const [leaving, setLeaving] = useState(false);
  const pending = useRef(false);
  const store = useStudioStore();
  const files = useShotFiles();
  const catalog = useStudioCatalog(initialFrameId);
  const camera = useCameraCapture(store.commitShot, (message, tone) => {
    kittyToast[tone]({ id: "bts-recording", title: message });
  });
  const leveler = useLeveler(store.toolbar.levelerEnabled);
  const sequence = useBoothSequence(camera);
  const target = store.getTargetShotCount();
  const slot = store.getNextSlotIndex();
  const retake = store.retakeSlotIndex !== null;
  const remaining = target - store.shots.filter(s => s.slotIndex < target).length;
  const full = !retake && !remaining;
  const ready = camera.status.kind === "ready";
  const running = sequence.running;
  const loadingFrame = !!initialFrameId && store.bootstrappedFrameId !== initialFrameId;
  const busy = files.uploading || leaving || loadingFrame || camera.status.kind === "requesting";
  const locked = running || busy;
  const auto = sequence.auto && !!store.toolbar.timerSeconds;
  const frameFirst = store.flowMode === "frame-first";
  const frame = frameFirst ? store.activeFrame : boothPrint(store.layoutPreset);
  const action = running ? "Dừng chụp" : full ? "Chỉnh ảnh" : !ready ? "Bật camera" :
    retake ? "Chụp lại" : auto && remaining > 1 ? "Chụp " + remaining + " tấm" : "Chụp ảnh";
  const hint = files.uploading ? "Đang thêm ảnh…" : loadingFrame ? "Đang lấy khung…" :
    full ? "Chọn tấm muốn chụp lại" : retake ? "Chụp lại tấm " + (slot + 1) :
    running && camera.countdown === null && !camera.isCapturing ? "Đổi dáng nào!" :
    "Tấm " + (slot + 1) + " / " + target;

  async function edit() {
    if (locked || !store.shots.length || pending.current) return;
    pending.current = true;
    setLeaving(true);
    try {
      if (camera.isRecording) await camera.toggleRecording();
      if (!frame) {
        open("frame");
        return;
      }
      store.setActiveFrame(frame, frameFirst);
      store.setStudioStep("editor");
    } catch {
      kittyToast.error({ id: "print-layout", title: "Chưa tải được khung", description: "Kiểm tra kết nối và bấm Chỉnh ảnh để thử lại." });
    } finally {
      pending.current = false;
      setLeaving(false);
    }
  }

  function press() {
    if (running) sequence.cancel();
    else if (!busy && !panel) {
      if (full) void edit();
      else sequence.start();
    }
  }

  function selectSlot(index: number) {
    if (locked) return;
    if (store.shots.some(s => s.slotIndex === index)) {
      store.setRetakeSlotIndex(store.retakeSlotIndex === index ? null : index);
      open(null);
    } else files.handleTriggerUpload(index);
  }

  return { panel, open, store, camera, catalog, leveler, files, sequence, full, frameFirst,
    slot, target, frame, ready, retake, auto, running, busy, locked, action, hint, press, edit, selectSlot };
}
