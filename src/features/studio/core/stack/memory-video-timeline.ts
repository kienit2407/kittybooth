export const MEMORY_VIDEO_LIMIT = 30;
export const MEMORY_VIDEO_WIDTH = 720;
export const MEMORY_VIDEO_HEIGHT = 1280;
export const MEMORY_VIDEO_FPS = 24;
export const MEMORY_INTRO_MS = 2200;
export const MEMORY_OUTRO_MS = 2400;

export function memoryVideoDuration(count: number): number {
  if (count < 1 || count > MEMORY_VIDEO_LIMIT || !Number.isInteger(count)) return 0;
  return 8000 + (count - 1) * 1700;
}

export function toggleMemoryPhoto(ids: readonly string[], id: string): string[] {
  if (ids.includes(id)) return ids.filter(value => value !== id);
  return ids.length < MEMORY_VIDEO_LIMIT ? [...ids, id] : [...ids];
}

export function memoryScene(timeMs: number, count: number) {
  const duration = memoryVideoDuration(count);
  if (!duration) throw new Error("Chọn từ 1 đến 30 ảnh.");
  const time = Math.max(0, Math.min(duration, timeMs));
  if (time < MEMORY_INTRO_MS) {
    return { kind: "intro" as const, progress: time / MEMORY_INTRO_MS, start: 0, duration };
  }
  if (time >= duration - MEMORY_OUTRO_MS) {
    return { kind: "outro" as const, progress: (time - duration + MEMORY_OUTRO_MS) / MEMORY_OUTRO_MS, start: duration - MEMORY_OUTRO_MS, duration };
  }
  const slot = (duration - MEMORY_INTRO_MS - MEMORY_OUTRO_MS) / count;
  const cursor = (time - MEMORY_INTRO_MS) / slot;
  const index = Math.min(count - 1, Math.floor(cursor));
  return { kind: "photo" as const, index, progress: cursor % 1, start: MEMORY_INTRO_MS + index * slot, duration };
}

/** Slide the preceding page out as the next page arrives. No pause or empty frame between shots. */
export function memoryPageTransition(timeMs: number, count: number) {
  const scene = memoryScene(timeMs, count);
  if (scene.kind === "intro") return null;
  const progress = (timeMs - scene.start) / 300;
  return progress >= 0 && progress < 1 ? { previousTime: scene.start - 1, progress } : null;
}
