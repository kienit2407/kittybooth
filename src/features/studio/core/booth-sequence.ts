import type { CaptureFlowMode, CaptureLayoutPresetId, StudioShot } from "./studio-types";

interface BoothState {
  studioStep: string;
  flowMode: CaptureFlowMode;
  layoutPreset: CaptureLayoutPresetId;
  activeFrame: { id: number } | null;
  shots: readonly Pick<StudioShot, "id" | "slotIndex">[];
  retakeSlotIndex: number | null;
  toolbar: { timerSeconds: number };
  getFirstEmptySlotIndex(): number | null;
  getTargetShotCount(): number;
}

function sameLayout(before: BoothState, now: BoothState) {
  return now.studioStep === "capture" && before.flowMode === now.flowMode &&
    (now.flowMode === "frame-first"
      ? before.activeFrame?.id === now.activeFrame?.id
      : before.layoutPreset === now.layoutPreset);
}

// A late upload, undo, or frame switch must not be overwritten by a pending JPEG.
export function canCommitCapture(before: BoothState, now: BoothState, slot: number) {
  if (!sameLayout(before, now) || slot < 0 || slot >= now.getTargetShotCount()) return false;
  if (before.retakeSlotIndex !== now.retakeSlotIndex) return false;
  const current = now.shots.find((shot) => shot.slotIndex === slot);
  if (before.retakeSlotIndex === null) return !current;
  const previous = before.shots.find((shot) => shot.slotIndex === slot);
  return slot === before.retakeSlotIndex && previous?.id === current?.id;
}

function pauseForPose(signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    function finish() {
      clearTimeout(timer);
      signal.removeEventListener("abort", finish);
      resolve();
    }
    const timer = setTimeout(finish, 650);
    signal.addEventListener("abort", finish, { once: true });
  });
}

export async function runBoothSequence(
  read: () => BoothState,
  capture: (slot: number) => Promise<StudioShot | null>,
  auto: boolean,
  signal: AbortSignal,
  pause = pauseForPose,
) {
  const initial = read();
  const target = initial.getTargetShotCount();
  const burst = auto && initial.retakeSlotIndex === null && initial.toolbar.timerSeconds > 0;

  // Bound the run even if another action deletes photos while the camera is active.
  for (let index = 0; index < target && !signal.aborted; index++) {
    const state = read();
    if (!sameLayout(initial, state) || state.getTargetShotCount() !== target) return;
    if (index > 0 && (state.retakeSlotIndex !== null || !state.toolbar.timerSeconds)) return;
    const slot = state.retakeSlotIndex ?? state.getFirstEmptySlotIndex();
    if (slot === null || !canCommitCapture(state, state, slot)) return;

    const shot = await capture(slot);
    if (!shot || !burst || signal.aborted) return;
    // triggerCapture commits synchronously before its promise resolves.
    const next = read();
    if (!next.shots.some((item) => item.id === shot.id) || next.getFirstEmptySlotIndex() === null) return;
    await pause(signal);
  }
}
