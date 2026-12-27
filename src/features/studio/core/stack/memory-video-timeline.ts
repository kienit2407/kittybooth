export const MEMORY_VIDEO_LIMIT = 30;
export const MEMORY_VIDEO_WIDTH = 720;
export const MEMORY_VIDEO_HEIGHT = 1280;
export const MEMORY_VIDEO_FPS = 24;
export const MEMORY_INTRO_MS = 1400;
export const MEMORY_OUTRO_MS = 1600;

export function memoryVideoDuration(count: number): number {
  if (count < 1 || count > MEMORY_VIDEO_LIMIT || !Number.isInteger(count)) return 0;
  return 6000 + (count - 1) * 1250;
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
    return { kind: "intro" as const, progress: time / MEMORY_INTRO_MS, duration };
  }
  if (time >= duration - MEMORY_OUTRO_MS) {
    return { kind: "outro" as const, progress: (time - duration + MEMORY_OUTRO_MS) / MEMORY_OUTRO_MS, duration };
  }
  const slot = (duration - MEMORY_INTRO_MS - MEMORY_OUTRO_MS) / count;
  const cursor = (time - MEMORY_INTRO_MS) / slot;
  return { kind: "photo" as const, index: Math.min(count - 1, Math.floor(cursor)), progress: cursor % 1, duration };
}
